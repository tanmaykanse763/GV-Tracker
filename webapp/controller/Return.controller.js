sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment"
], function (Controller, MessageToast, Fragment) {

"use strict";

return Controller.extend("gvtracker.controller.Return", {

    onInit: function () {

        var oRouter = this.getOwnerComponent().getRouter();

        oRouter.getRoute("RouteReturn")
            .attachPatternMatched(this._onRouteMatched, this);

    },

    _onRouteMatched: function () {

        console.log("Return screen opened");

    },



    /* ---------------- MOBILE VALUE HELP ---------------- */

    onMobileHelp: function () {

        if (!this._oMobileDialog) {

            Fragment.load({
                id: this.getView().getId(),  // prevents duplicate ID error
                name: "gvtracker.view.CustomerMobileDialog",
                controller: this
            }).then(function (oDialog) {

                this._oMobileDialog = oDialog;
                this.getView().addDependent(this._oMobileDialog);
                this._oMobileDialog.open();

            }.bind(this));

        } else {

            this._oMobileDialog.open();

        }

    },



    /* SELECT CUSTOMER */

    onSelectCustomer: function (oEvent) {

    var oContext = oEvent.getSource().getBindingContext();
    var oData = oContext.getObject();

    var sMobile = oData.phone;   // make sure this matches fragment binding

    this.byId("MobileInput").setValue(sMobile);

    if (this._oMobileDialog) {
        this._oMobileDialog.close();
    }

},


    /* CLOSE CUSTOMER DIALOG */

    onCloseCustomerDialog: function () {

        if (this._oMobileDialog) {
            this._oMobileDialog.close();
        }

    },



    /* ---------------- RETURN QTY CHANGE ---------------- */

    onReturnQtyChange: function (oEvent) {

        var oInput = oEvent.getSource();
        var sQty = oInput.getValue();
        var oRow = oInput.getParent();

        var price = oRow.getCells()[7].getText();
        var qty = parseInt(sQty || 0);

        var total = parseFloat(price) * qty;

        if (isNaN(total)) {
            total = 0;
        }

        oRow.getCells()[11].setText(total);

        this.calculateTotalReturn();

    },



    /* ---------------- TOTAL RETURN CALCULATION ---------------- */

    calculateTotalReturn: function () {

        var oTable = this.byId("giftReturnTable");
        var aItems = oTable.getItems();
        var total = 0;

        aItems.forEach(function (oItem) {

            var value = oItem.getCells()[11].getText();

            if (value) {
                total += parseFloat(value);
            }

        });

        this.byId("totalReturnValue")
            .setText("Total Return Items Value : " + total);

    },



    /* ---------------- CANCEL ---------------- */

    onCancel: function () {

        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo("RouteView1");

    },



    /* ---------------- SUBMIT ---------------- */

    onSubmit: function () {

        var oTable = this.byId("giftReturnTable");
        var aItems = oTable.getItems();

        if (aItems.length === 0) {

            MessageToast.show("No return items found");
            return;

        }

        MessageToast.show("Return Submitted Successfully");

    }

});

});