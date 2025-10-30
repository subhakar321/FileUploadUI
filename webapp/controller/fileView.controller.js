sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
    "use strict";
    return Controller.extend("my.app.controller.MainView", {
        onInit: function () {

            var newModel = new JSONModel();
            this.getView().setModel(newModel, "csvModel")
            var oModel = this.getOwnerComponent().getModel();
            oModel.read("/CsvRows", {
                success: function (data) {
                    this.getView().getModel("csvModel").setProperty("/csvRows", data.results);
                    // sap.m.MessageToast.show("Record created successfully!");
                    // console.log("Response:", data);
                }.bind(this),
                error: function (oError) {
                    sap.m.MessageToast.show("Create failed: " + oError.message);
                    console.error("Error details:", oError);
                }
            });
            this.getView().setModel(new JSONModel({ parsedRows: [] }));
        },


        // called when user selects a file
        onFileChange: function (oEvent) {
            var file = oEvent.getParameter("files") && oEvent.getParameter("files")[0];
            if (!file) return;
            var reader = new FileReader();
            var that = this;
            reader.onload = function (e) {
                var text = e.target.result;
                try {
                    var rows = that._parseCsv(text);
                    that.getView().getModel().setProperty("/parsedRows", rows);
                    MessageToast.show(rows.length + " rows parsed");
                } catch (err) {
                    MessageToast.show("CSV parse error: " + err.message);
                }
            };
            reader.readAsText(file);
        },


        // a tiny CSV parser for simple CSVs (no quoted-comma edge cases). Replace with PapaParse for full CSV support.
        _parseCsv: function (text) {
            var lines = text.split(/\r?\n/).filter(Boolean);
            if (lines.length === 0) return [];
            var headers = lines[0].split(",").map(function (h) { return h.trim().toLowerCase(); });
            var rows = [];
            for (var i = 1; i < lines.length; i++) {
                var cols = lines[i].split(",");
                if (cols.length === 1 && cols[0].trim() === "") continue; // skip empty
                var obj = {};
                for (var j = 0; j < headers.length; j++) {
                    obj[headers[j]] = (cols[j] || "").trim();
                }
                rows.push(obj);
            }
            return rows;
        },


        // send parsed rows to CAP endpoint
        onUploadPressed: async function () {
            var rows = this.getView().getModel().getProperty("/parsedRows");
            if (!rows || rows.length === 0) {
                MessageToast.show("No rows to upload");
                return;
            }
            //         var oModel=this.getOwnerComponent().getModel();
            //          oModel.create("/uploadCsv", rows, {
            //     success: function (data) {
            //         sap.m.MessageToast.show("Record created successfully!");
            //         console.log("Response:", data);
            //     },
            //     error: function (oError) {
            //         sap.m.MessageToast.show("Create failed: " + oError.message);
            //         console.error("Error details:", oError);
            //     }
            // });
            var oModel = this.getOwnerComponent().getModel();
            oModel.callFunction("/uploadCsv", {
                method: "GET", // function => GET; action => POST
                urlParameters: {
                    csvData: JSON.stringify(rows)
                },
                success: function (data) {
                    sap.m.MessageToast.show("Inserted: " + data.uploadCsv + " rows");
                     
                },
                error: function (oError) {
                    console.error(oError);
                    sap.m.MessageToast.show("Upload failed: " + oError.message);
                }
            });
             
            // try {
            //     // POST to /api/uploadCsv (custom endpoint in CAP)
            //     var response = await fetch('/odata/v2/catalog/uploadCsv', {
            //         method: 'POST',
            //         headers: { 'Content-Type': 'application/json' },
            //         body: JSON.stringify({ rows: rows })
            //     });
            //     if (!response.ok) {
            //         var text = await response.text();
            //         throw new Error(response.status + ' - ' + text);
            //     }
            //     var result = await response.json();

            //     MessageToast.show('Server inserted: ' + result.d.uploadCsv + ' rows');
            //     // optionally clear model
            //     this.getView().getModel().setProperty('/parsedRows', []);
            // } catch (err) {
            //     MessageToast.show('Upload failed: ' + err.message);
            // }
        //    this.getOwnerComponent().getRouter().navTo("FileTable");
        },
        onNav: function(){
this.getOwnerComponent().getRouter().navTo("FileTable");
        }


    });
});