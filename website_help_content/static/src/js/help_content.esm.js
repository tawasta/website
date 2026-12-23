/** @odoo-module **/

import {debounce} from "@web/core/utils/timing";
import {isVisible} from "@web/core/utils/ui";
import publicWidget from "@web/legacy/js/public/public_widget";

// Texts that are hidden, belong to a dialog or are being written by the visitor.
const EXCLUDED =
    ".modal, .offcanvas:not(.show), .visually-hidden, .visually-hidden-focusable, " +
    "[contenteditable='true'], .o_help_button, script, style, noscript, select, textarea";
// Elements that cannot contain a button, or that would cut it off.
const CLOSED = "a, button, label, summary, .text-truncate";
const CONTENT_EVENTS = [
    "shown.bs.tab",
    "shown.bs.collapse",
    "hidden.bs.collapse",
    "shown.bs.offcanvas",
    "hidden.bs.offcanvas",
];

// Without spaces, as a line break of the page is no space in the text of an element.
const normalize = (text) => text.replace(/\s+/g, "").toLowerCase();

/**
 * Shows each Help button next to the text its help topic names, or on the left
 * edge of the window when no text is named or the text is not visible.
 */
publicWidget.registry.HelpContent = publicWidget.Widget.extend({
    selector: ".o_help_content",

    start() {
        this.edge = this.el.querySelector(".o_help_edge");
        this.buttons = [...this.edge.querySelectorAll(".o_help_button")];
        this.content =
            document.querySelector("#wrap") || document.querySelector("main");
        if (this.content) {
            this.placeButtons = debounce(this._placeButtons.bind(this), 100);
            this.observer = new MutationObserver(this.placeButtons);
            this.observer.observe(this.content, {
                childList: true,
                subtree: true,
                attributeFilter: ["class"],
            });
            window.addEventListener("resize", this.placeButtons);
            for (const name of CONTENT_EVENTS) {
                document.addEventListener(name, this.placeButtons);
            }
            this._placeButtons();
        }
        this.edge.classList.remove("d-none");
        return this._super(...arguments);
    },

    destroy() {
        if (this.content) {
            this.observer.disconnect();
            this.placeButtons.cancel();
            window.removeEventListener("resize", this.placeButtons);
            for (const name of CONTENT_EVENTS) {
                document.removeEventListener(name, this.placeButtons);
            }
        }
        // The page editor must not find the buttons in the content of the page.
        this.edge.classList.add("d-none");
        this.edge.append(...this.buttons);
        this._super(...arguments);
    },

    _placeButtons() {
        const places = this.buttons.map((button) => this._findPlace(button));
        this.buttons.forEach((button, index) => {
            const place = places[index];
            this._placeButton(button, place);
            // Buttons side by side are told apart by the names of their topics.
            const isAlone = places.filter((other) => other === place).length === 1;
            const name = button.querySelector(".o_help_button_name");
            name.classList.toggle("visually-hidden", isAlone);
            name.previousElementSibling.classList.toggle("visually-hidden", !isAlone);
        });
        // The moves above are not changes of the page.
        this.observer.takeRecords();
    },

    /**
     * @param {HTMLElement} button
     * @returns {HTMLElement} the element that gets the button: inside it, or after
     *     it when it is closed
     */
    _findPlace(button) {
        const text = normalize(button.dataset.anchorText || "");
        let place = (text && this._findText(text)) || this.edge;
        let closed = place.closest(CLOSED);
        while (closed) {
            // What follows a summary is hidden until the visitor opens the details.
            place = closed.matches("summary") ? closed.parentElement : closed;
            closed = place.parentElement.closest(CLOSED);
        }
        return place;
    },

    _placeButton(button, place) {
        const isClosed = place.matches(`${CLOSED}, details`);
        const placed = isClosed
            ? this._getButtonsAfter(place)
            : [...place.children].filter((child) => this.buttons.includes(child));
        if (placed.includes(button)) {
            // A needless move would take the focus and break a click.
            return;
        }
        const isFocused = document.activeElement === button;
        // The buttons of one place follow the order of the topics.
        const order = this.buttons.indexOf(button);
        const next = placed.find((other) => this.buttons.indexOf(other) > order);
        if (next) {
            next.before(button);
        } else if (isClosed) {
            (placed.at(-1) || place).after(button);
        } else {
            place.append(button);
        }
        if (isFocused) {
            button.focus({preventScroll: true});
        }
    },

    _getButtonsAfter(element) {
        const buttons = [];
        let sibling = element.nextElementSibling;
        while (this.buttons.includes(sibling)) {
            buttons.push(sibling);
            sibling = sibling.nextElementSibling;
        }
        return buttons;
    },

    /**
     * @param {String} text normalized text
     * @returns {HTMLElement|undefined} the first visible element whose whole text
     *     is the given one, also when a part of it is for example in bold
     */
    _findText(text) {
        const walker = document.createTreeWalker(this.content, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const start = normalize(walker.currentNode.data);
            if (!start || !text.startsWith(start)) {
                continue;
            }
            let element = walker.currentNode.parentElement;
            while (
                element !== this.content &&
                this._getText(element).length < text.length
            ) {
                element = element.parentElement;
            }
            if (this._getText(element) === text && this._isUsable(element)) {
                return element;
            }
        }
        return undefined;
    },

    /** Returns the text of the element without the buttons placed in it. */
    _getText(element) {
        if (!element.querySelector(".o_help_button")) {
            return normalize(element.textContent);
        }
        const copy = element.cloneNode(true);
        copy.querySelectorAll(".o_help_button").forEach((button) => button.remove());
        return normalize(copy.textContent);
    },

    _isUsable(element) {
        return !element.closest(EXCLUDED) && isVisible(element);
    },
});

export default publicWidget.registry.HelpContent;
