.. image:: https://img.shields.io/badge/licence-AGPL--3-blue.svg
   :target: http://www.gnu.org/licenses/agpl-3.0-standalone.html
   :alt: License: AGPL-3

==============================================
Website: Website Specific Editor Access Rights
==============================================

* In multiwebsite environment, specify for each website who can edit it
* Raises access error when clicking the following without access rights
  to the current website

  * Top left Editor
  * Top right Edit or Translate

* The editor is not opened without access rights in any other way either, such as
  with a direct link to the editor or through the preview of another website
* New pages cannot be created on the website from the New button without access
  rights
* Only system administrators can see and change the required group

Configuration
=============
* Create new user groups per website
* Go to website form, and set the 'Required Group Membership for Editing'
  to the new group
* Add the appropriate users to that group. Ensure they also have the 
  website editor or restricted editor access right.


Usage
=====
* Try to launch the website editor via frontend without access

Known issues / Roadmap
======================
* The module prevents opening the editor and creating pages from the New button.
  Duplicating a page and saving content are not restricted on the server, so a user
  with the website editor access right can still change content for example in the
  HTML / CSS editor

Credits
=======

Contributors
------------

* Timo Talvitie <timo.talvitie@futural.fi>
* Valtteri Lattu <valtteri.lattu@futural.fi>

Maintainer
----------

.. image:: https://futural.fi/templates/tawastrap/images/logo.png
   :alt: Futural Oy
   :target: https://futural.fi/

This module is maintained by Futural Oy
