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

from werkzeug.exceptions import Forbidden, abort

from odoo import models
from odoo.http import request

# Public website routes a visitor needs to be able to sign in (with the
# background shapes of the login page), and the one-click unsubscribe routes
# that mail clients post without a session
LOGIN_ALLOWED_ROUTES = {
    "/web/login",
    "/html_editor/shape/<module>/<path:filename>",
    "/web/login/totp",
    "/web/signup",
    "/web/reset_password",
    "/website/lang/<lang>",
    "/favicon.ico",
    "/robots.txt",
    "/digest/<int:digest_id>/unsubscribe_oneclik",
    "/mailing/<int:mailing_id>/unsubscribe_oneclick",
    "/group/<int:group_id>/unsubscribe_oneclick",
}


class IrHttp(models.AbstractModel):
    _inherit = "ir.http"

    @classmethod
    def _pre_dispatch(cls, rule, args):
        # Checked before super(): it redirects record URLs to their slug,
        # which would show the record name to a visitor who is not signed in.
        routing = rule.endpoint.routing
        # Only website routes open to the public are locked: routes with
        # auth="user" already require login, and routes without website=True
        # (assets, images, payment webhooks) do not render website pages.
        if (
            routing.get("website")
            and routing.get("auth") == "public"
            and not LOGIN_ALLOWED_ROUTES.intersection(routing["routes"])
            and cls._is_login_required()
        ):
            if routing.get("type") == "jsonrpc":
                raise Forbidden()
            abort(cls._redirect_to_login())
        return super()._pre_dispatch(rule, args)

    @classmethod
    def _serve_fallback(cls):
        # CMS pages, redirects and attachments served by URL (such as the
        # cached sitemap) have no route of their own and are served here
        if cls._is_login_required():
            return cls._redirect_to_login()
        return super()._serve_fallback()

    @classmethod
    def _is_login_required(cls):
        if not request.env.user._is_public():
            return False
        # The language of the request is not validated yet: without lang=None
        # reading the website would also prefetch its translatable fields in
        # an inactive language and fail, as in website ir.http _match().
        website = request.env["website"].with_context(lang=None).get_current_website()
        return website.require_login

    @classmethod
    def _redirect_to_login(cls):
        return request.redirect_query(
            "/web/login", {"redirect": request.httprequest.full_path}
        )
