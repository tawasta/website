import logging

from odoo import _, fields, models
from odoo.exceptions import AccessDenied

_logger = logging.getLogger(__name__)


class Website(models.Model):
    _inherit = "website"

    allowed_editor_group_id = fields.Many2one(
        string="Required Group Membership for Editing",
        comodel_name="res.groups",
        help="If set, to edit this website the user needs to be also in this group, "
        "in addition to the standard Website Editor or Website Restricted "
        "Editor group.",
        # Website designers can write on websites: without this they could lift
        # the restriction from themselves.
        groups="base.group_system",
    )

    def check_website_specific_editor_access(self):
        # Access rights check function called from JS when editor is launched.
        # Without an existing website, for example when a page is created with "All
        # Websites" selected, core uses the current website.
        website = self.exists() or self.get_current_website()
        # Sudo, as only the system administrators can read the required group.
        allowed_group = website.sudo().allowed_editor_group_id
        if allowed_group and allowed_group not in self.env.user.groups_id:
            raise AccessDenied(
                _("You do not have permissions edit website %s.") % website.name
            )
