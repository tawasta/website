import re
from urllib.parse import unquote, urlsplit

from werkzeug.exceptions import HTTPException

from odoo import _, api, fields, models
from odoo.exceptions import ValidationError

URL_PATTERN = re.compile(r"/[^*?#]*\*?")


class HelpTopic(models.Model):
    _inherit = "help.topic"

    target = fields.Selection(
        selection_add=[("website", "Website")],
        ondelete={"website": "cascade"},
    )
    url_pattern = fields.Char(
        string="Page URL",
        help="Paste the address of the page. /shop is only that page, /shop/* is every "
        "page under it, and /shop* is both.",
    )
    anchor_text = fields.Char(
        string="Next to Text",
        translate=True,
        help="Copy a whole heading or another short text from the page. The button "
        "is shown next to it. When the field is empty or the text is not on the "
        "page, the button is on the left edge of the page.",
    )
    website_id = fields.Many2one(
        comodel_name="website",
        ondelete="cascade",
        help="Leave empty to show the help on every website.",
    )

    @api.constrains("target", "url_pattern")
    def _check_url_pattern(self):
        for topic in self:
            if topic.target == "website" and not URL_PATTERN.fullmatch(
                topic.url_pattern or ""
            ):
                raise ValidationError(
                    _(
                        "Give a page URL that starts with /, for example /shop. "
                        "The sign * can be only at the end, for example /shop/*."
                    )
                )

    @api.onchange("target")
    def _onchange_target(self):
        result = super()._onchange_target()
        if self.target != "website":
            self.url_pattern = False
            self.anchor_text = False
            self.website_id = False
        return result

    @api.onchange("url_pattern")
    def _onchange_url_pattern(self):
        """Let the user paste the address from the browser: keep only the page."""
        if not self.url_pattern:
            return
        address = self.url_pattern.strip()
        path = unquote(urlsplit(address).path)
        # The * may be typed after the parameters of the pasted address.
        wildcard = "*" if address.endswith("*") or path.endswith("*") else ""
        path = path.removesuffix("*") or "/"
        websites = self.website_id or self.env["website"].search([])
        for url_code in websites.language_ids.mapped("url_code"):
            if f"{path}/".startswith(f"/{url_code}/"):
                path = path[len(url_code) + 1 :] or "/"
                break
        self.url_pattern = path + wildcard

    @api.model
    def _get_website_topics(self, path, main_object=None):
        """Return the topics of the current website for the page at the path.

        :param str path: address of the page without the language
        :param main_object: record the page shows, if any
        """
        website = self.env["website"].get_current_website()
        paths = [path]
        if path == website.homepage_url:
            # Core renders a homepage of its own address under that address.
            paths.append("/")
        # Visitors have no access to the model: they get only the topics
        # published for the page they are on.
        topics = self.sudo().search_fetch(
            [
                ("target", "=", "website"),
                ("website_id", "in", [False, website.id]),
                ("company_id", "in", [False, website.company_id.id]),
            ],
            ["url_pattern"],
        )
        if not topics:
            return topics
        # A page made in the website editor can have an address that looks like a
        # record, for example /event/summer-2026.
        is_page = getattr(main_object, "_name", None) == "website.page"
        record_slugs = set() if is_page else self._get_record_slugs(path)
        return topics.filtered(
            lambda topic: any(topic._matches_path(path, record_slugs) for path in paths)
        )

    @api.model
    def _get_record_slugs(self, path):
        """Return the parts of the path that are records, such as office-chair-12."""
        try:
            _rule, args = self.env["ir.http"]._match(path)
        except HTTPException:
            return set()
        return {
            value.env.context.get("_converter_value")
            for value in args.values()
            if isinstance(value, models.BaseModel)
        }

    def _matches_path(self, path, record_slugs):
        self.ensure_one()
        record_positions = [
            position
            for position, part in enumerate(path.split("/"))
            if part in record_slugs
        ]
        path = self._normalize_path(path, record_positions)
        if not self.url_pattern.endswith("*"):
            return path == self._normalize_path(self.url_pattern, record_positions)
        base = self.url_pattern[:-1]
        parent = self._normalize_path(base, record_positions)
        if parent == "/":
            return True
        # /shop/* covers the pages under /shop, /shop* also /shop itself.
        return path.startswith(f"{parent}/") or (
            path == parent and not base.endswith("/")
        )

    @api.model
    def _normalize_path(self, path, record_positions):
        """Address a record by its id: its name changes with the language."""
        parts = path.rstrip("/").split("/")
        for position in record_positions:
            if position < len(parts):
                parts[position] = parts[position].rpartition("-")[2]
        return "/".join(parts) or "/"
