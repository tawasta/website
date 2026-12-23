from odoo import _, api, fields, models
from odoo.exceptions import ValidationError
from odoo.tools import is_html_empty


class HelpTopic(models.Model):
    _name = "help.topic"
    _description = "Help Topic"
    _order = "sequence, id"

    name = fields.Char(string="Title", required=True, translate=True)
    content = fields.Html(
        string="Help Text", required=True, translate=True, sanitize_style=True
    )
    active = fields.Boolean(default=True)
    sequence = fields.Integer(default=10)
    target = fields.Selection(
        selection=[("backend", "Backend")],
        string="Display Location",
        required=True,
        default="backend",
    )
    model_id = fields.Many2one(
        comodel_name="ir.model",
        string="Applies To",
        domain=[("transient", "=", False)],
        ondelete="cascade",
        help="The help is shown in the views of these records, for example Contact.",
    )
    # Users cannot read ir.model, but the web client needs the model of a topic.
    res_model = fields.Char(
        string="Model Name", related="model_id.model", store=True
    )
    view_type = fields.Selection(
        selection=[
            ("list", "List"),
            ("form", "Form"),
            ("kanban", "Kanban"),
            ("calendar", "Calendar"),
            ("pivot", "Pivot"),
            ("graph", "Graph"),
            ("activity", "Activity"),
        ],
        help="Leave empty to show the help in every view of the records.",
    )
    company_id = fields.Many2one(comodel_name="res.company", index=True)

    @api.constrains("content")
    def _check_content(self):
        if any(is_html_empty(topic.content) for topic in self):
            raise ValidationError(_("Write the help text."))

    @api.constrains("target", "model_id")
    def _check_model_id(self):
        if any(topic.target == "backend" and not topic.model_id for topic in self):
            raise ValidationError(_("Choose what the help applies to."))

    @api.onchange("target")
    def _onchange_target(self):
        """A hidden field must not keep limiting where the help is shown."""
        if self.target != "backend":
            self.model_id = False
            self.view_type = False
            self.company_id = False

    @api.model
    def get_backend_topics(self):
        """Return where the backend help topics are shown, without their texts."""
        return self.search_read(
            [("target", "=", "backend")], ["res_model", "view_type"]
        )
