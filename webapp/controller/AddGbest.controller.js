sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
],
function (BaseController, UIComponent, MessageToast, JSONModel) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.AddGbest", {
        onInit: function () {
            // OData
            this.odata = this.getOwnerComponent().getModel();

            //  View Model
            const oLocalModel = new JSONModel({
                currentGbest: {}
            });
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
        },

        onNavBack: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("Homepage");
        },

        onAddGbest: function () {
            //Auslesen der Eingabe
			var gbest_datum = this.getView().byId("input_datum").getValue();	
			var gbest_uhrzeit = this.getView().byId("input_uhrzeit").getValue();
			var gbest_ld = this.gbestGet("id_lieferdienst");
            var gbest_anmerkungen = this.getView().byId("input_anmerkungen").getValue();

			// Eingaben formattieren
            var gbest_datumuhrzeit = this.formDatumUhrzeit(gbest_datum, gbest_uhrzeit);
			
			//Sammeln der Daten in einem Array für das Back-End			
			var oNewDataModel={};

            oNewDataModel.Mehrkosten = "0.00";
            oNewDataModel.Admin = this.getOwnerComponent().currentUser;
            oNewDataModel.Anmerkungen = gbest_anmerkungen;
            oNewDataModel.Gesamtkosten = "0.00";
            oNewDataModel.Rabatt = "0.00";
            oNewDataModel.Datumuhrzeit = gbest_datumuhrzeit;
            oNewDataModel.IdLieferdienst = gbest_ld;

            // create Gesamtbestellung			
			this.getView().getModel().create("/ZLK_BA_GBESTSet", oNewDataModel, {
				method:"POST",
				success: () => {
                    this.onNavBack();                    
                    this.odata.refresh();
                    MessageToast.show("Gesamtbestellung wurde erstellt");
				},
				error: () => {
                    MessageToast.show("Fehler beim Anlegen der Gesamtbestellung!");
                }                    
			});
        },

        onSelectLD: function (oEvent) {
            let LD = oEvent.getParameter("selectedItem");

            if (LD) {
                this.gbestSet("id_lieferdienst", LD.getKey());
            }
        },

        buttonNewLD: function () {
            // buttonAddGbest ausblenden
            let buttonAddGbest = this.getView().byId("button_add_gbest"),
                visible = buttonAddGbest.getVisible();
            buttonAddGbest.setVisible(!visible);

            // gbest Input Felder ausgrauen
            let inputDatum = this.getView().byId("input_datum"),
                inputUhrzeit = this.getView().byId("input_uhrzeit"),
                inputLD = this.getView().byId("input_ld"),
                inputAnmerkungen = this.getView().byId("input_anmerkungen");
            let inputs = [inputDatum, inputUhrzeit, inputLD, inputAnmerkungen];
            inputs.forEach(input => {
                let editable = input.getEditable();
                input.setEditable(!editable);
            });

            // Elemente für neuen LD einblenden
            let titleNewLD = this.getView().byId("title_new_ld"),
                vboxName = this.getView().byId("vbox_new_ld_name"),
                vboxLink = this.getView().byId("vbox_new_ld_link"),
                titleAllLDs = this.getView().byId("title_all_lds"),
                tableAllLDs = this.getView().byId("table_ld");
                let elements = [titleNewLD, vboxName, vboxLink, titleAllLDs, tableAllLDs];
            elements.forEach(element => {
                let visible = element.getVisible();
                element.setVisible(!visible);
            });
        },

        buttonAddLD: function () {
            // input auslesen
            let feldName = this.getView().byId("input_new_ld_name"),
                feldLink = this.getView().byId("input_new_ld_link"),
                inputName = feldName.getValue(),
                inputLink = feldLink.getValue();

            // prüfen ob Name bereits existiert
            this.odata.read("/ZLKV_BA_LD", {
                filters: [new sap.ui.model.Filter("name", sap.ui.model.FilterOperator.EQ, inputName)],
                success: (oData) => {
                    if (oData.results.length > 0) {
                        MessageToast.show("Der Name ist bereits vergeben");
                    } 
                    else {
                        // create den LD
                        let oNewDataModel={};
                        oNewDataModel.Name = inputName;
                        oNewDataModel.Speisekarte = inputLink;
                        this.odata.create("/ZLK_BA_LDSet", oNewDataModel, {
                            method:"POST",
                            success: () => {                    
                                this.odata.refresh();
                                MessageToast.show("Gesamtbestellung wurde erstellt");
                            },
                            error: () => {
                                MessageToast.show("Fehler beim Anlegen der Gesamtbestellung!");
                            }                    
                        })
                    }
                },
                error: (err) => {
                    console.log(err);
                }
            });
            // input Felder leeren
            // tabelle refresh
        }
    });
});