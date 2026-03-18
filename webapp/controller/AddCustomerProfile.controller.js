sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("gvtracker.controller.AddCustomerProfile", {

        onInit: function () {

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteAddCustomer")
                .attachPatternMatched(this._onRouteMatched, this);

        },

        _onRouteMatched: function () {

            console.log("Add Customer Profile page loaded");

        },

        
        onMobileValidate: function (oEvent) {

            var oInput = oEvent.getSource();
            var sValue = oEvent.getParameter("value");

            var sClean = sValue.replace(/\D/g, "");

            if (sClean.length > 10) {
                sClean = sClean.substring(0, 10);
            }

            oInput.setValue(sClean);

            if (sClean.length < 10) {
                oInput.setValueState("Error");
                oInput.setValueStateText("Enter 10 digit mobile number");
            } else {
                oInput.setValueState("None");
            }

        },

        
        onEmailValidate: function (oEvent) {

            var oInput = oEvent.getSource();
            var sEmail = oInput.getValue();

            // Only letters before @gmail.com allowed
            var emailPattern = /^[a-zA-Z]+@gmail\.com$/;

            if (!emailPattern.test(sEmail)) {

                oInput.setValueState("Error");
                oInput.setValueStateText("Please enter a valid email address");

            } else {

                oInput.setValueState("None");

            }

        },


        onAddCustomer: function () {

            var oModel = this.getOwnerComponent().getModel();

            var oPayload = {

                name: this.byId("custName").getValue(),
                email: this.byId("custEmail").getValue(),
                phone: this.byId("custMobile").getValue(),
                phoneCode_code: parseInt(this.byId("countryCode").getSelectedKey()),
                salutation_code: this.byId("custTitle").getSelectedKey(),
                shoppingMall_plant_code: 8208

            };

            oModel.create("/CustomerSet", oPayload, {

                success: function () {

                    sap.m.MessageToast.show("Customer Added Successfully");

                },

                error: function (oError) {

                    console.log(oError);
                    sap.m.MessageToast.show("Error while saving customer");

                }

            });

        },

        
        onCancel: function () {

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView2");

        }

    });

});