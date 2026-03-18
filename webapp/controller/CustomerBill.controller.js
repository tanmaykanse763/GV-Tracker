sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast"
], function (Controller, JSONModel, Fragment, MessageToast) {

"use strict";

return Controller.extend("gvtracker.controller.CustomerBill", {

    stream: null,
    _selectedRowPath: null,

    onInit: function () {

    var oData = {
        bills: [
            {
                srno: 1,
                billNo: "",
                billValue: "",
                billPhoto: ""
            }
        ],
        totalValue: 0,
        uploadedPhoto: ""
    };

    var oModel = new JSONModel(oData);
    this.getView().setModel(oModel, "localModel");

    // Attach route event
    var oRouter = this.getOwnerComponent().getRouter();
    oRouter.getRoute("RouteCustomerBill")
        .attachPatternMatched(this._onRouteMatched, this);

},

_onRouteMatched: function () {

    
    var oMobileModel = this.getOwnerComponent().getModel("mobileModel");

    if (oMobileModel) {

        var sMobile = oMobileModel.getProperty("/mobile");

        if (this.byId("mobileInput")) {
            this.byId("mobileInput").setValue(sMobile);
        }

    }

},

  

    onAddRow: function () {

        var oModel = this.getView().getModel("localModel");
        var aBills = oModel.getProperty("/bills");

        aBills.push({
            srno: aBills.length + 1,
            billNo: "",
            billValue: "",
            billPhoto: ""
        });

        oModel.setProperty("/bills", aBills);
    },



    onDeleteRow: function () {

    var oTable = this.byId("billTable");
    var oModel = this.getView().getModel("localModel");

    var aSelectedItems = oTable.getSelectedItems();

    if (aSelectedItems.length === 0) {
        sap.m.MessageToast.show("Select row to delete");
        return;
    }

    var aBills = oModel.getProperty("/bills");

    aSelectedItems.forEach(function (oItem) {

        var oContext = oItem.getBindingContext("localModel");
        var sPath = oContext.getPath();
        var iIndex = parseInt(sPath.split("/")[2]);

        aBills.splice(iIndex, 1);

    });

    oModel.setProperty("/bills", aBills);

},   

onBillValueChange: function () {

    this.calculateTotal();

},

    calculateTotal: function () {

        var oModel = this.getView().getModel("localModel");
        var aBills = oModel.getProperty("/bills");

        var total = 0;

        aBills.forEach(function (oRow) {

            var val = parseFloat(oRow.billValue);

            if (!isNaN(val)) {
                total += val;
            }

        });

        oModel.setProperty("/totalValue", total);
    },

   

    onOpenCamera: function (oEvent) {

        var oItem = oEvent.getSource().getParent();
        this._selectedRowPath = oItem.getBindingContext("localModel").getPath();

        var that = this;

        if (!this._oCameraDialog) {

            Fragment.load({
                name: "gvtracker.view.CameraDialog",
                controller: this
            }).then(function (oDialog) {

                that._oCameraDialog = oDialog;
                that.getView().addDependent(oDialog);
                oDialog.open();

                that.startCamera();

            });

        } else {

            this._oCameraDialog.open();
            this.startCamera();

        }
    },

    

    startCamera: function () {

        var video = document.getElementById("cameraVideo");

        navigator.mediaDevices.getUserMedia({
            video: true
        }).then(function (stream) {

            video.srcObject = stream;

        }).catch(function () {

            MessageToast.show("Camera not accessible");

        });

    },

    

    onTakePhoto: function () {

        var video = document.getElementById("cameraVideo");
        var canvas = document.getElementById("photoCanvas");

        var context = canvas.getContext("2d");

        context.drawImage(video, 0, 0, 300, 200);

        var imageData = canvas.toDataURL("image/jpeg");

        var oModel = this.getView().getModel("localModel");

        oModel.setProperty("/uploadedPhoto", imageData);
        console.log(imageData);

        if (this._selectedRowPath) {
            oModel.setProperty(this._selectedRowPath + "/billPhoto", imageData);
        }

        this._capturedBase64 = imageData.split(",")[1];

        MessageToast.show("Photo Captured");
    },

    

    onCameraOk: function () {

        if (this._oCameraDialog) {
            this._oCameraDialog.close();
        }

        MessageToast.show("Photo Saved");
    },

   

    onCameraCancel: function () {

        if (this._oCameraDialog) {
            this._oCameraDialog.close();
        }

    },

   

    onFileSelected: function (oEvent) {

        var oFile = oEvent.getParameter("files")[0];

        if (oFile) {

            var reader = new FileReader();
            var that = this;

            reader.onload = function (e) {

                var imageData = e.target.result;

                var oModel = that.getView().getModel("localModel");

                oModel.setProperty("/uploadedPhoto", imageData);

                if (that._selectedRowPath) {
                    oModel.setProperty(that._selectedRowPath + "/billPhoto", imageData);
                }

            };

            reader.readAsDataURL(oFile);

            MessageToast.show("Photo Uploaded Successfully");
        }
    },

    

    onUploadPhoto: function () {

        var oODataModel = this.getOwnerComponent().getModel();

        var payload = {
            fileName: "billphoto.jpg",
            contentType: "image/jpeg",
            content: this._capturedBase64
        };

        oODataModel.create("", payload, {

            success: function () {
                MessageToast.show("Photo uploaded successfully");
            },

            error: function () {
                MessageToast.show("Upload failed");
            }

        });

    },

    

    onCancel: function () {

        var oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo("RouteView2");

    },

   

    onSubmit: function () {

    var oLocalModel = this.getView().getModel("localModel");
    var aBills = oLocalModel.getProperty("/bills");

    var oODataModel = this.getOwnerComponent().getModel();

    if (!aBills || aBills.length === 0) {
        MessageToast.show("Bill is Successfuly Submitted");
        return;
    }

    aBills.forEach(function (oBill) {

        if (!oBill.billPhoto) {
            return;
        }

        var base64Data = oBill.billPhoto.split(",")[1];

        var payload = {
            fileName: oBill.billNo + ".jpg",
            contentType: "image/jpeg",
            content: base64Data
        };

        oODataModel.create("/AttachmentSet", payload, {

            success: function () {
                MessageToast.show("Bill is Successfully Submitted");
            },

            error: function () {
                MessageToast.show("Upload failed");
            }

        });

    });

}

});
});