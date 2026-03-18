sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment"
], function (Controller, Filter, FilterOperator, MessageToast, MessageBox, JSONModel, Fragment) {

"use strict";

return Controller.extend("gvtracker.controller.Replacement", {

    onInit: function () {

        var oModel = this.getOwnerComponent().getModel();
        this.getView().setModel(oModel);

        var oReplacementData = {
            assignGiftVouchers: []
        };

        var oReplacementModel = new JSONModel(oReplacementData);

        this.getView().setModel(oReplacementModel, "replacementModel");

    },



    /* CUSTOMER MOBILE VALUE HELP */

    onCustomerValueHelp: function () {

        if (!this._oMobileDialog) {

            Fragment.load({
                id: this.getView().getId(),   // important to avoid duplicate ID
                name: "gvtracker.view.MobileSelectDialog",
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


    /* CLOSE DIALOG (CANCEL BUTTON) */

    onCloseCustomerDialog: function () {

        if (this._oMobileDialog) {
            this._oMobileDialog.close();
        }

    },


    /* SELECT CUSTOMER */

    onSelectCustomer: function (oEvent) {

        var oItem = oEvent.getSource();

        var sMobile = oItem.getBindingContext().getProperty("phone");

        this.byId("mobileInput").setValue(sMobile);

        if (this._oMobileDialog) {
            this._oMobileDialog.close();
        }

    },



    /* SEARCH */

    onSearch: function (oEvent) {

        var sQuery = oEvent.getParameter("query");

        var oTable = this.byId("giftTable");

        var oBinding = oTable.getBinding("items");

        if (sQuery) {

            var aFilters = [
                new Filter("MaterialName", FilterOperator.Contains, sQuery),
                new Filter("Description", FilterOperator.Contains, sQuery),
                new Filter("Brand", FilterOperator.Contains, sQuery)
            ];

            var oFilter = new Filter({
                filters: aFilters,
                and: false
            });

            oBinding.filter(oFilter);

        } else {

            oBinding.filter([]);

        }

    },



    /* CALCULATE TOTAL */

    onItemSelect: function () {

        var oTable = this.byId("giftTable");

        var aSelectedItems = oTable.getSelectedItems();

        var total = 0;

        aSelectedItems.forEach(function (oItem) {

            var oData = oItem.getBindingContext().getObject();

            var price = parseFloat(oData.price) || 0;

            total += price;

        });

        this.byId("totalAssignValue").setText(
            "Total Assign Items Value : " + total
        );

    },



    /* QTY CHANGE */

    onQtyChange: function (oEvent) {

        var iValue = oEvent.getSource().getValue();

        if (iValue <= 0) {
            MessageToast.show("Quantity must be greater than 0");
        }

    },



    /* ADD SELECTED GIFT */

    onAddGift: function () {

        var oGiftTable = this.byId("giftTable");

        var aSelectedItems = oGiftTable.getSelectedItems();

        if (aSelectedItems.length === 0) {

            MessageToast.show("Please select at least one gift");

            return;

        }

        var oReplacementModel = this.getView().getModel("replacementModel");

        var aAssigned = oReplacementModel.getProperty("/assignGiftVouchers");

        aSelectedItems.forEach(function (oItem) {

            var oData = oItem.getBindingContext().getObject();

            aAssigned.push({
                gvr_no: "",
                campaign_name: "",
                issueDate: "",
                coupon: oData.coupon,
                material: oData.material,
                descr: oData.descr,
                brand: oData.brand,
                price: oData.price,
                issue_quantity: 1,
                return_quantity: 0,
                expDate: oData.expDate,
                total_amount: oData.price
            });

        });

        oReplacementModel.setProperty("/assignGiftVouchers", aAssigned);

        MessageToast.show("Gift added to Assigned table");

    },



    /* SUBMIT */

    onSubmit: function () {

        var oReplacementModel = this.getView().getModel("replacementModel");

        var oPayload = oReplacementModel.getData();

        console.log("Replacement Payload:", oPayload);

        MessageToast.show("Gift issued successfully");

    },



    /* CANCEL SCREEN */

    onCancel: function () {

        var oRouter = this.getOwnerComponent().getRouter();

        MessageBox.confirm(
            "Are you sure to discard this Gift Issue creation activity?",
            {
                title: "Confirm",
                actions: ["Cancel", "Discard"],
                emphasizedAction: "Discard",

                onClose: function (oAction) {

                    if (oAction === "Discard") {

                        oRouter.navTo("RouteView1");

                    }

                }
            }
        );

    }

});

});