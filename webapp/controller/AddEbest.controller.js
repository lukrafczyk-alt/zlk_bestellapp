sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast"
],
function (BaseController, UIComponent, MessageToast) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.AddEbest", {
        onInit: function () {
            // OData Model
            this.odata = this.getOwnerComponent().getModel();

            // Router
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("AddEbest").attachPatternMatched(this.onRouteMatched, this);

            // ViewModel
            const oLocalModel = new sap.ui.model.json.JSONModel();
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
        },

         onRouteMatched: function (oEvent) {
            this.gbest_id = oEvent.getParameter("arguments").ID;

            // viewModel und input felder leeren
            
        },

        onNavBack: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("Homepage");
        },

        onAddEbest: function () {
            // Auslesen der Eingabe
			var ebest_bestellung = this.getView().byId("input_bestellung").getValue();
            var ebest_kosten = this.viewModel.getProperty("/produktkosten");

            // Eingaben formatieren
            ebest_kosten = String(this.formatFloat((ebest_kosten)));

			// Sammeln der Daten in einem Array für das Back-End			
			var oNewDataModel={};

            oNewDataModel.IdGesamtbestellung = this.gbest_id;
            oNewDataModel.Bestellung = ebest_bestellung;
            oNewDataModel.Kosten = ebest_kosten;
            oNewDataModel.Besteller = this.getOwnerComponent().currentUser;
            
			// Einzelbestellung aus den Daten erstellen
			this.getView().getModel().create("/ZLK_BA_EBESTSet", oNewDataModel, {
				method:"POST",
				success: () => {
                    this.onNavBack();                    
                    this.odata.refresh();
                    MessageToast.show("Einzelbestellung erfolgreich angelegt!");
				},
				error: () => {
                    MessageToast.show("Fehler beim Anlegen der Einzelbestellung!");
                }                    
			});
        },

        ButtonCalc: function() {
            // Eingabefelder anzeigen / ausblenden
            let vbox = this.getView().byId("vbox_input_calc"),
                input_endsumme = this.getView().byId("input_produktkosten_add_ebest"),
                visible = vbox.getVisible();

            vbox.setVisible(!visible);
            input_endsumme.setEditable(visible);
        },

        ButtonCalcMehrkosten: function () {
            // Eingabefelder anzeigen / ausblenden
            let vbox = this.getView().byId("vbox_mehrkosten_pos"),
                input_mehrkosten = this.getView().byId("input_mehrkosten_add_ebest"),
                visible = vbox.getVisible();

            vbox.setVisible(!visible);
            input_mehrkosten.setEditable(visible);
        },

        submitKosten: function (oEvent) {
            let input = oEvent.getParameter("value");
            let eingabefeld = oEvent.getSource();
            let output = this.formatPrice(input);
            
            let path = eingabefeld.getBinding("value").getPath();
            this.viewModel.setProperty("/" + path, output)

            this.calcEndsumme();
        },        

        calcEndsumme: function () {
            let vbox = this.getView().byId("vbox_mehrkosten_pos");
            if (vbox.getVisible() === true) {
                this.calcMehrkosten();
            }                
            vbox = this.getView().byId("vbox_input_calc");
            if (vbox.getVisible() === true) {
                let gesamtsumme = this.formatFloat(this.viewModel.getProperty("/gesamtsumme")),
                    mehrkosten = this.formatFloat(this.viewModel.getProperty("/mehrkosten")),
                    produktkosten = this.formatPrice(gesamtsumme - mehrkosten);

                this.viewModel.setProperty("/produktkosten", produktkosten);
            }
        },

        calcMehrkosten: function () {
            let lieferkosten = this.formatFloat(this.viewModel.getProperty("/lieferkosten")),
                service = this.formatFloat(this.viewModel.getProperty("/service")),
                trinkgeld = this.formatFloat(this.viewModel.getProperty("/trinkgeld")),
                otherMk = this.formatFloat(this.viewModel.getProperty("/otherMk"));
            
            let mehrkosten = this.formatPrice(lieferkosten + service + trinkgeld + otherMk);
            this.viewModel.setProperty("/mehrkosten", mehrkosten);
        }
    });
});