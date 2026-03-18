sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, Fragment, MessageToast, Filter, FilterOperator) {

    "use strict";

    return Controller.extend("gvtracker.controller.View2", {

        onInit: function () {

            var oRouter = this.getOwnerComponent().getRouter();

            oRouter.getRoute("RouteView2")
                .attachPatternMatched(this._onRouteMatched, this);

            this.byId("addCustomerProfileBtn").setEnabled(true);
            this.byId("addCustomerBillBtn").setEnabled(false);

        },

        _onRouteMatched: function () {

            console.log("Create screen opened");

        },

        onMobileFocus: function () {

            this.byId("addCustomerProfileBtn").setEnabled(false);
            this.byId("addCustomerBillBtn").setEnabled(true);

        },

        onMobileTyping: function (oEvent) {

            var sValue = oEvent.getSource().getValue();

            if (!sValue || sValue.length === 0) {

                this.byId("addCustomerProfileBtn").setEnabled(true);
                this.byId("addCustomerBillBtn").setEnabled(false);

            } else {

                this.byId("addCustomerProfileBtn").setEnabled(false);
                this.byId("addCustomerBillBtn").setEnabled(true);

            }

        },

        onOpenAddCustomer: function () {

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteAddCustomer");

        },

        onOpenCustomerBill: function () {

            var sMobile = this.byId("mobileInput").getValue();

            if (!sMobile) {
                MessageToast.show("Please select customer mobile first");
                return;
            }

            var oData = { mobile: sMobile };

            var oModel = new sap.ui.model.json.JSONModel(oData);

            this.getOwnerComponent().setModel(oModel, "mobileModel");

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteCustomerBill");

        },

        /* OPEN CUSTOMER VALUE HELP */

        onMobileCheck: function () {

            var that = this;

            if (!this._oMobileDialog) {

                Fragment.load({
                    id: this.getView().getId(),   // FIX duplicate ID
                    name: "gvtracker.view.MobileSelectDialog",
                    controller: this
                }).then(function (oDialog) {

                    that._oMobileDialog = oDialog;
                    that.getView().addDependent(oDialog);
                    oDialog.open();

                });

            } else {

                this._oMobileDialog.open();

            }

        },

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

            this.byId("addCustomerBillBtn").setEnabled(true);
            this.byId("addCustomerProfileBtn").setEnabled(false);

            if (this._oMobileDialog) {
                this._oMobileDialog.close();
            }

        },

        /* CUSTOMER SEARCH */

        onSearchCustomer: function (oEvent) {

            var sValue = oEvent.getParameter("newValue");

            var aFilters = [];

            if (sValue) {

                aFilters.push(new Filter(
                    "name",
                    FilterOperator.Contains,
                    sValue
                ));

            }

            var oTable = this.byId("customerTable");

            if (oTable) {

                var oBinding = oTable.getBinding("items");

                if (oBinding) {
                    oBinding.filter(aFilters);
                }

            }

        },

        /* CAMPAIGN VALUE HELP */

        onOpenCampaignDialog: function () {

            if (!this._oCampaignDialog) {

                Fragment.load({
                    id: this.getView().getId(),
                    name: "gvtracker.view.CampaignDialog",
                    controller: this
                }).then(function (oDialog) {

                    this._oCampaignDialog = oDialog;
                    this.getView().addDependent(oDialog);
                    this._oCampaignDialog.open();

                }.bind(this));

            } else {

                this._oCampaignDialog.open();

            }

        },

        onCloseCampaignDialog: function () {


            console.log("Cancel pressed");

            if (this._oCampaignDialog) {
                this._oCampaignDialog.close();
            }

        },

        onSelectCampaign: function (oEvent) {

            var oItem = oEvent.getSource();
            var sCampaign = oItem.getBindingContext().getProperty("name");

            this.byId("campaignInput").setValue(sCampaign);

            this._oCampaignDialog.close();

        },

        /* CAMPAIGN SEARCH */

        onCampaignSearch: function (oEvent) {

            var sValue = oEvent.getParameter("newValue");

            var aFilters = [];

            if (sValue) {

                aFilters.push(new Filter(
                    "name",
                    FilterOperator.Contains,
                    sValue
                ));

            }

            var oTable = this.byId("campaignTable");

            if (oTable) {

                var oBinding = oTable.getBinding("items");

                if (oBinding) {
                    oBinding.filter(aFilters);
                }

            }

        },

        /* ITEM SELECT + TOTAL CALCULATION */

        onItemSelect: function () {

            this.updateTotalValue();

        },

        onIssueQtyChange: function () {

            this.updateTotalValue();

        },

        updateTotalValue: function () {

            var oTable = this.byId("giftTable");
            var aItems = oTable.getItems();
            var total = 0;

            aItems.forEach(function (oItem) {

                var oCheckBox = oItem.getCells()[0];

                if (oCheckBox.getSelected()) {

                    var price = parseFloat(oItem.getBindingContext().getProperty("price"));
                    var qty = oItem.getCells()[5].getValue();

                    total += price * qty;

                }

            });

            this.byId("totalAssignValue").setText(
                "Total Assign Items Value : " + total
            );

        },

        /* MOBILE VALIDATION */

        onMobileValidate: function (oEvent) {

            var oInput = oEvent.getSource();
            var sValue = oInput.getValue();

            sValue = sValue.replace(/[^0-9]/g, "");

            if (sValue.length > 10) {
                sValue = sValue.substring(0, 10);
            }

            oInput.setValue(sValue);

            if (sValue.length !== 10) {

                oInput.setValueState("Error");
                oInput.setValueStateText("Mobile number must be 10 digits");

            } else {

                oInput.setValueState("None");

            }

        },

        onCancel: function () {

            var oRouter = this.getOwnerComponent().getRouter();

            oRouter.navTo("RouteView1");

        },

        onSubmit: function () {

            var oTable = this.byId("giftTable");
            var aItems = oTable.getItems();
            var aSelectedItems = [];

            aItems.forEach(function (oItem) {

                var oCheckBox = oItem.getCells()[0];

                if (oCheckBox.getSelected()) {
                    aSelectedItems.push(oItem.getBindingContext().getObject());
                }

            });

            if (aSelectedItems.length === 0) {

                MessageToast.show("Please select at least one item");
                return;

            }

            MessageToast.show("Successfully Submitted");

        }

    });

});