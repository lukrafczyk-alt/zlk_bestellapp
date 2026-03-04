sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast"
],
function (BaseController, UIComponent, MessageToast) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.EditEbest", {
        onInit: function () {
            //  Odata Model
            this.odata = this.getOwnerComponent().getModel();

            // Route
            var oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("EditEbest").attachPatternMatched(this.onRouteMatched, this);

            //  View Model
            const oLocalModel = new sap.ui.model.json.JSONModel({
                currentEbest: {}
            });
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
        },

        onRouteMatched: function (oEvent) {
            // ebest in view Model speichern
            this.viewModel = this.getView().getModel("viewModel");
            this.ebest_id = oEvent.getParameter("arguments").ID;
            this.gbest_id = oEvent.getParameter("arguments").gbest_id;

            this.viewModelSetEbest();            

            // page binden
            this.getView().bindElement({
                path: "/to_einzelbestellung(" + this.ebest_id + ")",
                parameters: {expand: 'to_besteller'}
            });
        },

        onNavBack: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("Homepage");
        },

        viewModelSetEbest: function () {
            this.odata.read("/ZLKV_BA_GBEST(guid'"+ this.gbest_id +"')/to_einzelbestellung(guid'" + this.ebest_id + "')", {
                success: (oData) => {
                    this.viewModel.setProperty("/id",oData.id);
                    this.viewModel.setProperty("/id_gbest", oData.id_gesamtbestellung);
                    this.viewModel.setProperty("/bestellung", oData.bestellung);
                    this.viewModel.setProperty("/produktkosten", oData.produktkosten);
                    this.viewModel.setProperty("/besteller", oData.besteller);
                    this.viewModel.setProperty("/besteller_vorname", oData.besteller_vorname);
                    this.viewModel.setProperty("/besteller_nachname", oData.besteller_nachname);                  
                },
                error: () => {console.log("Fehler beim Laden der Ebest")}
            })
        },

        buttonCalc: function() {
            // Eingabefelder anzeigen / ausblenden
            let vbox = this.getView().byId("vbox_input_calc_edit_ebest"),
                input_endsumme = this.getView().byId("edit_input_produktkosten"),
                visible = vbox.getVisible();

            vbox.setVisible(!visible);
            input_endsumme.setEditable(visible);
        },

        ButtonCalcMehrkosten: function () {
            // Eingabefelder anzeigen / ausblenden
            let vbox = this.getView().byId("vbox_mehrkosten_pos_edit_ebest"),
                input_mehrkosten = this.getView().byId("input_mehrkosten_edit_ebest"),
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
            let vbox = this.getView().byId("vbox_mehrkosten_pos_edit_ebest");
            if (vbox.getVisible() === true) {
                this.calcMehrkosten();
            }                
            vbox = this.getView().byId("vbox_input_calc_edit_ebest");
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
        },

        onSaveChanges: function () {
            // Kosten-Eingabe bestätigen
            let eingabefeld = this.getView().byId("edit_input_produktkosten"),
                kosten = eingabefeld.getValue(),
                output = this.formatPrice(kosten);
            
            let path = eingabefeld.getBinding("value").getPath();
            this.viewModel.setProperty("/" + path, output)

            this.calcEndsumme();

            // Eingaben lesen
            let bestellung = this.getView().byId("edit_input_bestellung").getValue();
            kosten = String(this.formatFloat(kosten));

            // Neue Daten in JSON-Model speichern
            let newEbest = {};

            newEbest.Bestellung = bestellung;
            newEbest.Kosten = kosten;

            // Einzelbestellung aktualisieren
            this.odata.update("/ZLK_BA_EBESTSet(guid'"+ this.ebest_id +"')", newEbest, {
                method: "PUT",
                success: () => {
                    this.onNavBack();
                    MessageToast.show("Einzelbestellung erfolgreich aktualisiert")
                },
                error: () => {MessageToast.show("Einzelbestellung konnte nicht aktualisiert werden!")}
            })
        },

        onDeleteEbest: function () {
            this.odata.remove("/ZLK_BA_EBESTSet(guid'"+ this.ebest_id +"')", {
                success: () => {
                    this.odata.refresh();
                    this.onNavBack();
                    MessageToast.show("Einzelbestellung wurde gelöscht");                    
                },
                error: () => {MessageToast.show("Einzelbestellung konnte nicht gelöscht werden!")}
            })
        }
    })
})