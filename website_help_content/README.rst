.. image:: https://img.shields.io/badge/licence-AGPL--3-blue.svg
   :target: http://www.gnu.org/licenses/agpl-3.0-standalone.html
   :alt: License: AGPL-3

====================
Website Help Content
====================

* Help texts for website and portal pages, written with the help topics of the
  Help Content module.
* A page that has a help text shows a Show help button. The text opens in a dialog
  only when the visitor clicks the button. Signing in is not needed.
* The writer of the help chooses the pages and the place of the button: next to a
  text of the page or on its left edge. No code is needed.
* Works on every page of the website, whichever website modules are installed.

Configuration
=============
\-

Usage
=====
* Open Help topics in the main menu, create a topic and choose Website as the
  display location.
* Paste the address of the page in Page URL. The domain and the language are
  removed from it.
* The end of the address chooses the pages: /shop is only that page, /shop/* is
  every page under it, and /shop* is both. /* is the whole website.
* To place the button, copy a whole heading or another short text from the page to
  Next to Text. The button is shown next to the first place where the text is
  visible. Translate the text when the website has several languages.
* When Next to Text is empty, or the text is not visible on the page, the button is
  a tab on the left edge of the page. On a narrow screen the tab is at the
  bottom and shows only the icon. The header and the footer are not searched for the text.
* When several buttons are in the same place, they show the titles of their topics.
* The address of one record, for example a product, keeps working when its name
  changes and in every language of the website.
* A help text is public: anyone who can open the page can read it. It is not
  shown on the error page or the password page of a protected page.

Known issues / Roadmap
======================
* The help of a single blog tag or partner page has to be given a new address when
  the name of the tag or the partner changes. A blog tag with a translated name
  needs a help topic of its own for each language.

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
