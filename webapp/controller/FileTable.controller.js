sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    'sap/m/ColumnListItem',
    'sap/m/Input',
    'sap/base/util/deepExtend'
], function (Controller, JSONModel, MessageToast, ColumnListItem, Input, deepExtend) {
    "use strict";
    return Controller.extend("my.app.controller.MainView", {
        onInit: function () {
            var tableModel = new JSONModel();
            this.getView().setModel(tableModel, "TableModel")
            this.onReadCSV();
            this.oTable = this.byId("idProductsTable");
            this.oReadOnlyTemplate = this.byId("idProductsTable").getBindingInfo("items").template.clone();
            this.rebindTable(this.oReadOnlyTemplate, "Navigation");
            this.oEditableTemplate = new ColumnListItem({
                cells: [
                    new Input({
                        value: "{TableModel>id}"
                    }), new Input({
                        value: "{TableModel>name}"

                    }), new Input({
                        value: "{TableModel>place}"
                    }),
                ]
            });
        },
        onReadCSV: function(){
               var oModel = this.getOwnerComponent().getModel();
            oModel.read("/CsvRows", {
                success: function (data) {
                    this.getView().getModel("TableModel").setProperty("/csvRows", data.results);
                    // sap.m.MessageToast.show("Record created successfully!");
                    // console.log("Response:", data);
                }.bind(this),
                error: function (oError) {
                    sap.m.MessageToast.show(oError.message);
                    console.error("Error details:", oError);
                }
            });
        },
        rebindTable: function (oTemplate, sKeyboardMode) {
            this.oTable.bindItems({
                path: "TableModel>/csvRows",
                template: oTemplate,
                templateShareable: true,
                key: "TableModel>id"
            }).setKeyboardMode(sKeyboardMode);
        },
        onEdit: function () {
            this.aProductCollection = deepExtend([], this.getView().getModel("TableModel").getProperty("/csvRows"));
            this.byId("editButton").setVisible(false);
            this.byId("saveButton").setVisible(true);
            this.byId("cancelButton").setVisible(true);
            this.rebindTable(this.oEditableTemplate, "Edit");
        },
        	onCancel: function() {
			this.byId("cancelButton").setVisible(false);
			this.byId("saveButton").setVisible(false);
			this.byId("editButton").setVisible(true);
			var newTABDATA=this.getView().getModel("TableModel").getProperty("/csvRows");
            this.getView().getModel("TableModel").setProperty("/csvRows",newTABDATA);
			this.rebindTable(this.oReadOnlyTemplate, "Navigation");
		},
        onSave: function () {
    this.byId("saveButton").setVisible(false);
    this.byId("cancelButton").setVisible(false);
    this.byId("editButton").setVisible(true);

    var oODataModel = this.getOwnerComponent().getModel();  // <-- OData V2 Model
    var aUpdatedRows = this.getView().getModel("TableModel").getProperty("/csvRows");

    // Loop through each row to update individually
    aUpdatedRows.forEach(function (oRow) {
        // Construct the OData entity path — assuming 'id' is your key
        var sPath = "/CsvRows(" + oRow.id + ")";

        // Payload (exclude the id if backend auto-generates it)
        var oPayload = {
            name: oRow.name,
            place: oRow.place
        };

        oODataModel.update(sPath, oPayload, {
            success: function () {
                console.log("Record " + oRow.id + " updated successfully");
            },
            error: function (oError) {
                console.error("Error updating record " + oRow.id, oError);
                sap.m.MessageToast.show("Update failed for record " + oRow.id);
            }
        });
    });

    // Refresh the table after updates
    this.onReadCSV();

    sap.m.MessageToast.show("All records updated successfully!");
    this.rebindTable(this.oReadOnlyTemplate, "Navigation");
},
 onPressBack: function () {
        this.getOwnerComponent().getRouter().navTo("RoutefileView");
      },

    })
});