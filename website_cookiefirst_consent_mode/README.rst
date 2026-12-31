.. image:: https://img.shields.io/badge/licence-AGPL--3-blue.svg
   :target: http://www.gnu.org/licenses/agpl-3.0-standalone.html
   :alt: License: AGPL-3

=================================
Website: Cookiefirst Consent Mode
=================================
* Google Consent Mode is denied by default for every visitor until the visitor
  makes a choice in the Cookiefirst banner.
* The consent defaults and the Cookiefirst banner are loaded at the beginning of
  the page, before Google Tag Manager and Google Analytics.
* Odoo no longer grants the consents automatically when its own cookies bar is
  disabled. Only the Cookiefirst banner updates the consent.

Configuration
=============
* Go to Website > Configuration > Settings and enable "Use Cookiefirst" with the
  Cookiefirst ID. Without the ID the module changes nothing.
* Make sure that the domain of the website is set, if the installed Cookiefirst
  integration needs it for loading the banner. Without the banner the consent
  stays denied for every visitor.
* Keep the cookies bar of Odoo disabled.
* In the Cookiefirst admin panel, enable Google Consent Mode and keep the default
  of every consent type as denied.

Usage
=====
* Open the website in a private window with Google Tag Assistant. The first consent
  event is a default with every type denied. An update event is sent only after
  a choice in the banner.

Known issues / Roadmap
======================
* Google scripts added by hand to the custom head code of the website are not
  handled by this module.

Credits
=======

Contributors
------------

* Valtteri Lattu <valtteri.lattu@futural.fi>

Maintainer
----------

.. image:: https://futural.fi/templates/tawastrap/images/logo.png
   :alt: Futural Oy
   :target: https://futural.fi/

This module is maintained by Futural Oy
