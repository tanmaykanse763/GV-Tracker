sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("gvtracker.controller.Display", {

        
        onInit: function () {

            this.oRouter = this.getOwnerComponent().getRouter();

            this.oRouter.getRoute("RouteDisplay")
                .attachPatternMatched(this._onObjectMatched, this);

            
            var oUIModel = new JSONModel({
                mode: "create"
            });

            this.getView().setModel(oUIModel, "ui");
        },


        _onObjectMatched: function (oEvent) {

            var sId = oEvent.getParameter("arguments").id;
            console.log("Received ID:", sId);

            if (!sId) {
                MessageToast.show("ID missing");
                return;
            }

            var sPath = "/GVHeaderSet(guid'" + sId + "')";
            var that = this;   

            this.getView().bindElement({
                path: sPath,
                parameters: {
                    expand: "assignGiftVouchers/giftVoucher,returnGiftVouchers/giftVoucher"
                },
                events: {
                    dataReceived: function (oEvent) {

                        var oData = oEvent.getParameter("data");
                        console.log("DATA RECEIVED:", oData);

                        // 🔥 STEP 1 DEBUG
                        setTimeout(function () {
                            var fullData = that.getView().getBindingContext().getObject();
                            console.log("FULL DATA:", fullData);

                            if (fullData.returnGiftVouchers) {
                                console.log("Return Data:", fullData.returnGiftVouchers);
                            } else {
                                console.log(" No returnGiftVouchers found");
                            }

                        }, 1000);
                    }
                }
            });
        },

        onSelectGvr: function (oEvent) {

    var oItem = oEvent.getParameter("listItem");

    if (!oItem) {
        return;
    }

    var oContext = oItem.getBindingContext();
    var sPath = oContext.getPath();

    console.log("Selected Path:", sPath);

   
    this.getView().bindElement({
        path: sPath,
        parameters: {
            expand: "assignGiftVouchers/giftVoucher,returnGiftVouchers/giftVoucher"
        }
    });
},

       
        onSelectMode: function (oEvent) {

            var iIndex = oEvent.getParameter("selectedIndex");
            var sMode = "create";

            if (iIndex === 0) {
                sMode = "create";
            } else if (iIndex === 1) {
                sMode = "return";
            } else if (iIndex === 2) {
                sMode = "replacement";
            }

            this.getView().getModel("ui").setProperty("/mode", sMode);

            console.log("Selected Mode:", sMode);

            
            this.getView().getModel().refresh(true);
        },

        onViewBill: function () {

            console.log("Button Clicked");

            this.getOwnerComponent().getRouter().navTo("RouteBillDetails", {
                gvr: "10000001"
            });
        },

       
        onHomePress: function () {
            this.getOwnerComponent().getRouter().navTo("RouteView1", {}, true);
        },

       
        onBack: function () {
            window.history.go(-1);
        }

    });

});