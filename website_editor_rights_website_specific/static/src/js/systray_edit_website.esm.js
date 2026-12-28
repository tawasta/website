/** @odoo-module **/

import {
    checkWebsiteEditorAccess,
    getPreviewedWebsiteId,
} from "@website_editor_rights_website_specific/js/website_editor_access.esm";
import {patch} from "@web/core/utils/patch";
import {registry} from "@web/core/registry";
import {useEffect} from "@odoo/owl";

// Access the "Edit" systray button via the registry
const EditWebsiteSystray = registry
    .category("website_systray")
    .get("EditWebsite").Component;

patch(EditWebsiteSystray.prototype, {
    setup() {
        super.setup();
        // Core stops the spinner of the button only when the editor has loaded,
        // which does not happen when the editor is refused.
        useEffect(
            (edition) => {
                if (!edition) {
                    this.state.isLoading = false;
                }
            },
            () => [this.websiteContext.edition]
        );
    },

    /**
     * Patch the startEdit function to be async, and
     * do the access rights check to backend before launching the
     * editor.
     */
    async startEdit() {
        await checkWebsiteEditorAccess(this.env, getPreviewedWebsiteId(this.env));

        // If no accessDenied error raised in backend,
        // proceed with core logic to launch the editor
        super.startEdit(...arguments);
    },
});
