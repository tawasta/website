/** @odoo-module **/

import {
    checkWebsiteEditorAccess,
    getPreviewedWebsiteId,
} from "@website_editor_rights_website_specific/js/website_editor_access.esm";
import {WebsiteEditorComponent} from "@website/components/editor/editor";
import {WebsiteTranslator} from "@website/components/translator/translator";
import {patch} from "@web/core/utils/patch";
import {status} from "@odoo/owl";

/**
 * Every way to start the editor or the translator ends up in publicRootReady:
 * the systray buttons, a new page and the enable_editor URL parameter. The
 * access rights are therefore checked here before the editor is shown.
 *
 * @param {WebsiteEditorComponent} component
 * @param {Function} start core logic that shows the editor
 */
async function startWithAccess(component, start) {
    // Core calls publicRootReady twice when the page is ready before the editor
    if (component.isCheckingAccess) {
        return;
    }
    component.isCheckingAccess = true;
    try {
        await checkWebsiteEditorAccess(
            component.env,
            getPreviewedWebsiteId(component.env)
        );
    } catch (error) {
        component.websiteContext.edition = false;
        component.websiteContext.translation = false;
        // The check can also fail when an open editor reloads itself: without
        // these the preview would keep the layout of the editor.
        component.websiteContext.snippetsLoaded = false;
        document.body.classList.remove("editor_has_dummy_snippets");
        component.websiteService.unblockPreview();
        throw error;
    } finally {
        component.isCheckingAccess = false;
    }
    // The user may have left the preview during the check
    if (status(component) !== "destroyed") {
        start();
    }
}

patch(WebsiteEditorComponent.prototype, {
    async publicRootReady() {
        await startWithAccess(this, () => super.publicRootReady());
    },
});

// The translator overrides the method without calling super
patch(WebsiteTranslator.prototype, {
    async publicRootReady() {
        await startWithAccess(this, () => super.publicRootReady());
    },
});
