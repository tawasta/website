/** @odoo-module **/

import {HelpDialog} from "./help_dialog.esm";
import {reactive} from "@odoo/owl";
import {registry} from "@web/core/registry";

const UPDATE_METHODS = [
    "create",
    "copy",
    "write",
    "web_save",
    "unlink",
    "action_archive",
    "action_unarchive",
];

/**
 * Knows in which views a help topic is shown, and opens the topics. The texts
 * are read only when the user opens them.
 */
export const helpContentService = {
    dependencies: ["orm", "dialog"],
    start(env, {orm, dialog}) {
        const state = reactive({topics: []});
        let opening = false;

        async function load() {
            try {
                state.topics = await orm.silent.call(
                    "help.topic",
                    "get_backend_topics"
                );
            } catch (error) {
                // The user did not ask for help: do not interrupt the work.
                console.warn("The help topics could not be loaded.", error);
            }
        }

        function getTopicIds(resModel, viewType) {
            return state.topics
                .filter(
                    (topic) =>
                        topic.res_model === resModel &&
                        (!topic.view_type || topic.view_type === viewType)
                )
                .map((topic) => topic.id);
        }

        async function open(topicIds) {
            // A double click must not open the dialog twice.
            if (opening) {
                return;
            }
            opening = true;
            try {
                const topics = await orm.searchRead(
                    "help.topic",
                    [["id", "in", topicIds]],
                    ["name", "content"]
                );
                if (topics.length) {
                    dialog.add(HelpDialog, {topics});
                } else {
                    // Removed by someone else after this page was loaded.
                    await load();
                }
            } finally {
                opening = false;
            }
        }

        env.bus.addEventListener("RPC:RESPONSE", ({detail}) => {
            const {model, method} = detail.data.params;
            if (
                model === "help.topic" &&
                UPDATE_METHODS.includes(method) &&
                !detail.error
            ) {
                load();
            }
        });
        load();

        return {state, getTopicIds, open};
    },
};

registry.category("services").add("help_content", helpContentService);
