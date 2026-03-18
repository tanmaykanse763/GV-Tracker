sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, MessageToast, Fragment, Filter, FilterOperator) => {
    "use strict";

    return Controller.extend("gvtracker.controller.View1", {

        onInit: function () {

            var oModel = this.getOwnerComponent().getModel();

            oModel.read("/CustomerSet", {
                success: function (data) {
                    console.log("Customer Data:", data);
                },
                error: function (err) {
                    console.log(err);
                }
            });

        },

        onModeSelect: function () {

            var oGroup = this.byId("actionGroup");
            var oSelected = oGroup.getSelectedButton();
            var oInput = this.byId("gvrInput");

            if (!oSelected || !oInput) return;

            var sText = oSelected.getText();

            if (sText === "DISPLAY") {
                oInput.setShowValueHelp(true);
            } else {
                oInput.setShowValueHelp(false);
            }

        },

        onValueHelp: function () {

            if (!this._oGvrDialog) {

                Fragment.load({
                    id: this.getView().getId(),
                    name: "gvtracker.view.GvrValueHelpDialog",
                    controller: this
                }).then(function (oDialog) {

                    this._oGvrDialog = oDialog;
                    this.getView().addDependent(this._oGvrDialog);
                    this._oGvrDialog.open();

                }.bind(this));

            } else {
                this._oGvrDialog.open();
            }
        },


           getSelectedGvrId: function (oEvent) {

    var oItem = oEvent.getParameter("listItem");

    if (!oItem) {
        MessageToast.show("Please select a GVR from list");
        return null;
    }

    var oData = oItem.getBindingContext().getObject();

    console.log("Selected Data:", oData);

    return oData.ID;   // 🔥 return GUID
},
        onSelectGvr: function (oEvent) {

            var oItem = oEvent.getParameter("listItem") || oEvent.getSource();
            var oData = oItem.getBindingContext().getObject();

            var sGvr = oData.gv_no;

            console.log("Selected GVR:", sGvr);


    var sId = this.getSelectedGvrId(oEvent);

    if (sId) {
        this._selectedGvrId = sId;   // 🔥 store globally
    }

            this.byId("gvrInput").setValue(sGvr);

            this._oGvrDialog.close();
        },

        onCloseGvrDialog: function () {
            if (this._oGvrDialog) {
                this._oGvrDialog.close();
            }
        },

        onGvrSearch: function (oEvent) {

            var sValue = oEvent.getParameter("newValue");

            var oTable = this.byId("gvrTable");
            var oBinding = oTable.getBinding("items");

            if (sValue) {
                var oFilter = new Filter("gv_no", FilterOperator.Contains, sValue);
                oBinding.filter([oFilter]);
            } else {
                oBinding.filter([]);
            }
        },

    
        OnExecute: function () {

            var oGroup = this.byId("actionGroup");
            var iIndex = oGroup.getSelectedIndex();

            var oRouter = this.getOwnerComponent().getRouter();

            if (iIndex === 0) {

                oRouter.navTo("RouteView2");

            } else if (iIndex === 1) {

                oRouter.navTo("RouteReturn");

            } else if (iIndex === 2) {

                oRouter.navTo("RouteReplacement");

            } 

              else if (iIndex === 3) {

        
        var sId = this._selectedGvrId;

        if (!sId) {
            MessageToast.show("Please select GVR from list");
            return;
        }

        console.log("Navigating with ID:", sId);

        oRouter.navTo("RouteDisplay", {
            id: sId  
        });

    } else {

        MessageToast.show("Please select an option");

            }
        }

    });
});