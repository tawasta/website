/** @odoo-module **/

import {Component, markup} from "@odoo/owl";
import {Dialog} from "@web/core/dialog/dialog";
import {_t} from "@web/core/l10n/translation";

export class HelpDialog extends Component {
    setup() {
        // The html field sanitizes the content on the server.
        this.topics = this.props.topics.map((topic) => ({
            ...topic,
            content: markup(topic.content),
        }));
        this.title = this.topics.length === 1 ? this.topics[0].name : _t("Help topics");
    }
}

HelpDialog.template = "help_content.HelpDialog";
HelpDialog.components = {Dialog};
HelpDialog.props = {
    topics: Array,
    close: Function,
};
