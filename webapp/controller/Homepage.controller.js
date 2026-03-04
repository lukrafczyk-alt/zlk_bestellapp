sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
],
function (BaseController, UIComponent, MessageToast, JSONModel) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.Homepage", {
        onInit: function () {
            // OData
            this.odata = this.getOwnerComponent().getModel();

            // ViewModel
            const oLocalModel = new JSONModel({
                expanded: {}
            });
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
            this.viewModel.setProperty("/currentUser", this.getOwnerComponent().currentUser);
        },

        onPressGbest: function (oEvent) {
            let oRow = oEvent.getSource();

            let oHbox = oRow.findAggregatedObjects(true, function (oControl) {  // Überprüft jedes child-Control der Zeile
                return oControl.isA("sap.m.HBox") && oControl.data("role") === "expandBox"; // Wenn es sich um eine Hbox mit role = expandBox (customData) handelt wird es in einem Array gespeichert
            })[0]; // Die erste passende Hbox wird ausgewählt

            // Diese aus-/einblenden
            let bVisible = oHbox.getVisible();
            oHbox.setVisible(!bVisible);
        },

        onButtonAddGbest: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("AddGbest");
        },

        onButtonAddEbest: function (oEvent) {
            let oRouter = UIComponent.getRouterFor(this),
                oButton = oEvent.getSource(),
                oTable = oButton.getParent();


            oRouter.navTo("AddEbest", {
                ID: oTable.getBindingContext().getObject().id
            });
        },
        
        onButtonEditEbest: function (oEvent) {
            let oRouter = UIComponent.getRouterFor(this),
                oButton = oEvent.getSource(),
                oTableEbest = oButton.getParent(),
                oTableGbest = oTableEbest.getParent();

            oRouter.navTo("EditEbest", {
                gbest_id: oTableGbest.getBindingContext().getObject().id,
                ID: oTableEbest.getBindingContext().getObject().id
            });
        },

        onPressGbestDetail: function (oEvent) {
            let gbest_id = oEvent.getSource().getBindingContext().getObject().id;
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("GbestDetail", {
                ID: gbest_id
            });
        },

        onPressGbestAdminDetail: function (oEvent) {
            let gbest_id = oEvent.getSource().getBindingContext().getObject().id;
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("GbestAdminDetail", {
                ID: gbest_id
            });
        }
    });
});
