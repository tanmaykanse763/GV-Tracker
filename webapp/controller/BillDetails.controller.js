sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, Filter, FilterOperator, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("gvtracker.controller.BillDetails", {

        onInit: function () {

    console.log("BillDetails Loaded"); // 🔥 check this

    this.oRouter = this.getOwnerComponent().getRouter();

    this.oRouter.getRoute("RouteBillDetails")
        .attachPatternMatched(this._onObjectMatched, this);
},

        _onObjectMatched: function (oEvent) {

            console.log("Route triggered");

            var sGvr = oEvent.getParameter("arguments").gvr;

            console.log("Received GVR:", sGvr);

            if (!sGvr) {
                MessageToast.show("No GVR received");
                return;
            }

            this._loadData(sGvr);
        },

        _loadData: function (sGvr) {

            var oModel = this.getOwnerComponent().getModel();
            var that = this;

            console.log("Calling BillSet with:", sGvr);

            oModel.read("/BillSet", {
                filters: [
                    new Filter("GvNo", FilterOperator.EQ, sGvr) // ✅ FIXED
                ],

                success: function (oData) {

                    console.log("Bill Data:", oData);

                    that.getView().getModel().setProperty("/BillSet", oData.results);
                },

                error: function (oError) {
                    console.log("Error:", oError);
                    MessageToast.show("Failed to load Bill Data");
                }
            });
        },

        onBack: function () {
            window.history.go(-1);
        },

        onHome: function () {
            this.getOwnerComponent().getRouter().navTo("RouteView1");
        }

    });
});