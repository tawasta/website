##############################################################################
#
#    Author: Futural Oy
#    Copyright 2026- Futural Oy (https://futural.fi)
#
#    This program is free software: you can redistribute it and/or modify
#    it under the terms of the GNU Affero General Public License as
#    published by the Free Software Foundation, either version 3 of the
#    License, or (at your option) any later version.
#
#    This program is distributed in the hope that it will be useful,
#    but WITHOUT ANY WARRANTY; without even the implied warranty of
#    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
#    GNU Affero General Public License for more details.
#
#    You should have received a copy of the GNU Affero General Public License
#    along with this program. If not, see http://www.gnu.org/licenses/agpl.html
#
##############################################################################

from odoo import fields, models
from odoo.fields import Domain


class Website(models.Model):
    _inherit = "website"

    require_login = fields.Boolean(
        string="Require Login",
        help="Visitors who are not signed in are redirected to the login page "
        "on every page of this website.",
    )

    def write(self, vals):
        res = super().write(vals)
        if vals.get("require_login"):
            self._unlink_sitemap_cache()
        return res

    def _unlink_sitemap_cache(self):
        # A sitemap cached while the website was public lists its pages, and
        # the public user who created it can still read it from /web/content
        domain = Domain.OR(
            Domain("url", "=like", f"/sitemap-{website.id}-%") for website in self
        )
        # sudo: the cache is created by any visitor, not by the current user
        self.env["ir.attachment"].sudo().search(domain).unlink()
