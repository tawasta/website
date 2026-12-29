/** @odoo-module **/

/**
 * Ask the backend whether the user may edit the website. The returned promise
 * is rejected with an access error if not.
 *
 * @param {Object} env
 * @param {Number} websiteId
 * @returns {Promise}
 */
export function checkWebsiteEditorAccess(env, websiteId) {
    return env.services.orm.call(
        "website",
        "check_website_specific_editor_access",
        [[websiteId]],
        {}
    );
}

/**
 * The website of the page shown in the preview. It can differ from the website
 * selected in the preview, when the page itself has switched the website.
 *
 * @param {Object} env
 * @returns {Number}
 */
export function getPreviewedWebsiteId(env) {
    const {pageDocument, currentWebsite} = env.services.website;
    return Number(pageDocument?.documentElement.dataset.websiteId) || currentWebsite.id;
}
