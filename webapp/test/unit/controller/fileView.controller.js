/*global QUnit*/

sap.ui.define([
	"fileupload/controller/fileView.controller"
], function (Controller) {
	"use strict";

	QUnit.module("fileView Controller");

	QUnit.test("I should test the fileView controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
