/** @odoo-module **/

import {
    checkWebsiteEditorAccess,
    getPreviewedWebsiteId,
} from "@website_editor_rights_website_specific/js/website_editor_access.esm";
import {patch} from "@web/core/utils/patch";
import {registry} from "@web/core/registry";

// Access the "Translate" systray button via the registry
const TranslateWebsiteSystray = registry
    .category("website_systray")
    .get("TranslateWebsiteSystray").Component;

patch(TranslateWebsiteSystray.prototype, {
    /**
     * Patch the startTranslate function to be async, and
     * do the access rights check to backend before launching the
     * translation view.
     */

    async startTranslate() {
        await checkWebsiteEditorAccess(this.env, getPreviewedWebsiteId(this.env));

        // If no accessDenied error raised in backend,
        // proceed with core logic to launch the translation editor
        super.startTranslate(...arguments);
    },
});
