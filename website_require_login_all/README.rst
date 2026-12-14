.. image:: https://img.shields.io/badge/licence-AGPL--3-blue.svg
   :target: http://www.gnu.org/licenses/agpl-3.0-standalone.html
   :alt: License: AGPL-3

=========================================
Website: Require Login for the Whole Site
=========================================

* Puts the whole website behind login, starting from the homepage.
* A visitor who is not signed in is redirected to the login page, and back
  to the requested page after signing in.
* Covers every public website page: the homepage, website pages and the pages
  of installed apps (events, shop, blog and so on), also pages added later.
* The login, two-factor authentication, sign up, password reset and language
  switch pages, the favicon and robots.txt stay public so that visitors can
  sign in.
* One-click unsubscribe links of emails keep working, as mail clients use them
  without signing in.
* Website pages, redirects and files served by their address, such as the
  cached sitemap, are locked too. Enabling the setting removes the sitemap
  cached while the website was public.
* robots.txt tells search engines not to crawl the website.
* Record links, such as /event/1, are redirected before the record name is
  added to the address, so the address does not reveal the record.
* Background requests of a page (JSON-RPC) get an access denied response
  instead of a redirect.
* Technical routes that do not render website pages, such as images, assets
  and payment provider webhooks, are not locked. They still follow the access
  rights of the public user, so the images and file names of published
  records can be fetched by their id.
* Signed-in portal and internal users see the website as before.

Configuration
=============
* Go to Website > Configuration > Settings and enable Require Login for the
  website. On a multi-website database the setting is per website.
* Keep Customer Account set to On invitation: with free sign up anyone can
  create an account and see the website.

Usage
=====
* Open any page of the website without signing in: the login page opens.

Known issues / Roadmap
======================
* Links in emails, such as event registration links, also require login.
  After signing in the visitor returns to the link.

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
