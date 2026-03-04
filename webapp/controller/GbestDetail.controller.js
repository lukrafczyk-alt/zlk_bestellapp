sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent"
],
function (BaseController, UIComponent) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.GbestDetail", {
        onInit: function () {
            //  Odata Model
            this.odata = this.getOwnerComponent().getModel();

            // Route
            var oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("GbestDetail").attachPatternMatched(this.onRouteMatched, this);

            //  View Model
            const oLocalModel = new sap.ui.model.json.JSONModel({
                currentGbest: {}
            });
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
        },

        onRouteMatched: function (oEvent) {
            // gbest in view Model speichern           
            let gbest_id = oEvent.getParameter("arguments").ID;

            this.viewModelSetGbest(gbest_id);

            // page binden
            this.getView().bindElement({
                path: "/ZLKV_BA_GBEST(guid'" + gbest_id + "')",
                parameters: {expand: 'to_einzelbestellung/to_besteller'}
            });
        },

        onNavBack: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("Homepage");
        }
    });
});