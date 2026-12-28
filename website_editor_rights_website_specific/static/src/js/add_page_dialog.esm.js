/** @odoo-module **/

import {AddPageConfirmDialog} from "@website/components/dialog/add_page_dialog";
import {checkWebsiteEditorAccess} from "@website_editor_rights_website_specific/js/website_editor_access.esm";
import {patch} from "@web/core/utils/patch";

patch(AddPageConfirmDialog.prototype, {
    /**
     * The page creation route refuses the user as well, but it answers with an
     * HTML error page that the dialog cannot show.
     */
    async addPage() {
        try {
            await checkWebsiteEditorAccess(this.env, this.props.websiteId);
        } catch (error) {
            // The buttons of the dialog stay disabled after a failed click
            this.props.close();
            throw error;
        }
        return super.addPage(...arguments);
    },
});
