/** @odoo-module **/

import {ControlPanel} from "@web/search/control_panel/control_panel";
import {patch} from "@web/core/utils/patch";
import {useService} from "@web/core/utils/hooks";
import {useState} from "@odoo/owl";

patch(ControlPanel.prototype, {
    setup() {
        super.setup();
        this.helpContent = useService("help_content");
        // Subscribes the control panel to the topics, which load after the page.
        this.helpState = useState(this.helpContent.state);
    },

    get helpTopicIds() {
        // Client actions use the control panel without a search model.
        const resModel = this.env.searchModel?.resModel;
        return this.helpState.topics.length && resModel
            ? this.helpContent.getTopicIds(resModel, this.env.config.viewType)
            : [];
    },

    openHelp() {
        return this.helpContent.open(this.helpTopicIds);
    },
});
