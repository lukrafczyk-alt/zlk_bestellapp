sap.ui.define([
    "./BaseController",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast",
    "sap/ui/core/format/DateFormat"
],
function (BaseController, UIComponent, MessageToast, DateFormat) {
    "use strict";

    return BaseController.extend("zlkbestellapp.controller.GbestAdmin", {
        onInit: function () {
            //  Odata Model
            this.odata = this.getOwnerComponent().getModel();

            // Route
            var oRouter = UIComponent.getRouterFor(this);
            oRouter.getRoute("GbestAdminDetail").attachPatternMatched(this.onRouteMatched, this);

            //  View Model
            const oLocalModel = new sap.ui.model.json.JSONModel({
                currentGbest: {}
            });
            this.getView().setModel(oLocalModel, "viewModel");
            this.viewModel = this.getView().getModel("viewModel");
        },

        onRouteMatched: function (oEvent) {
            // gbest in view Model speichern           
            this.gbest_id = oEvent.getParameter("arguments").ID;
            this.viewModelSetGbest(this.gbest_id);

            // page binden
            this.getView().bindElement({
                path: "/ZLKV_BA_GBEST(guid'" + this.gbest_id + "')",
                parameters: {expand: 'to_einzelbestellung/to_besteller'}
            });
        },

        onNavBack: function () {
            let oRouter = UIComponent.getRouterFor(this);
            oRouter.navTo("Homepage");
        },

        submitKosten: function (oEvent) {
            let input = oEvent.getParameter("value");
            let eingabefeld = oEvent.getSource();
            let output = this.formatPrice(input);
            
            let path = eingabefeld.getBinding("value").getPath();
            this.viewModel.setProperty("/" + path, output)

            this.calcGesamtpreis();
        },        

        calcGesamtpreis: function () {
            let vbox = this.getView().byId("vbox_mehrkosten_pos_admin");
            if (vbox.getVisible() === true) {
                this.calcMehrkosten();
            }
            let produktkosten = this.formatFloat(this.gbestGet("produktkosten")),
                rabattsumme = this.formatFloat(this.gbestGet("rabattsumme")),
                mehrkosten = this.formatFloat(this.gbestGet("mehrkosten")),
                gesamtpreis = produktkosten - rabattsumme + mehrkosten;

            this.gbestSet("gesamtpreis", gesamtpreis);
        },        

        ButtonCalcMehrkosten: function () {
            // Eingabefelder anzeigen / ausblenden
            let vbox = this.getView().byId("vbox_mehrkosten_pos_admin"),
                input_mehrkosten = this.getView().byId("input_mehrkosten"),
                visible = vbox.getVisible();

            vbox.setVisible(!visible);
            input_mehrkosten.setEditable(visible);
        },

        buttonNewLD: function () {
            // buttonAddGbest ausblenden
            let buttonAddGbest = this.getView().byId("button_save_changes"),
                visible = buttonAddGbest.getVisible();
            buttonAddGbest.setVisible(!visible);

            // gbest Input Felder und Buttons ausgrauen
            let inputDatum = this.getView().byId("datepicker"),
                inputUhrzeit = this.getView().byId("timepicker"),
                inputLD = this.getView().byId("input_ld_admin"),
                inputAnmerkungen = this.getView().byId("input_anmerkungen_admin"),
                inputRabatt = this.getView().byId("input_rabatt_admin"),
                buttonProzent = this.getView().byId("button_rabatt_prozent"),
                buttonEuro = this.getView().byId("button_rabatt_euro"),
                inputMehrkosten = this.getView().byId("input_mehrkosten"),
                buttonCalc = this.getView().byId("admin_calc_mehrkosten_button");
            let inputs = [inputDatum, inputUhrzeit, inputLD, inputAnmerkungen, inputRabatt, inputMehrkosten];
            inputs.forEach(input => {
                let editable = input.getEditable();
                input.setEditable(!editable);
            });
            let buttons = [buttonProzent, buttonEuro, buttonCalc];
            buttons.forEach(button => {
                let visible = button.getVisible();
                button.setVisible(!visible);
            });

            // Elemente für neuen LD einblenden
            let titleNewLD = this.getView().byId("title_new_ld_admin"),
                vboxName = this.getView().byId("vbox_new_ld_name_admin"),
                vboxLink = this.getView().byId("vbox_new_ld_link_admin"),
                titleAllLDs = this.getView().byId("title_all_lds_admin"),
                tableAllLDs = this.getView().byId("table_ld_admin");
                let elements = [titleNewLD, vboxName, vboxLink, titleAllLDs, tableAllLDs];
            elements.forEach(element => {
                let visible = element.getVisible();
                element.setVisible(!visible);
            });
        },        

        buttonAddLD: function () {
            // input auslesen
            let feldName = this.getView().byId("input_new_ld_name_admin"),
                feldLink = this.getView().byId("input_new_ld_link_admin"),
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
                                MessageToast.show("Lieferdiesnt wurde gespeichert");
                            },
                            error: () => {
                                MessageToast.show("Fehler beim Speichern des Lieferdienstes!");
                            }                    
                        })
                    }
                },
                error: (err) => {
                    console.log(err);
                }
            });
        },

        onPressProzent: function () {
            let produktkosten = this.gbestGet("produktkosten"),
                rabatt_input = this.getView().byId("input_rabatt_admin").getValue(),
                rabatt_prozent = this.formatProzent(rabatt_input),
                rabattsumme = (produktkosten * this.formatFloat(rabatt_prozent)) / 100;

            this.gbestSet("rabattsumme", rabattsumme);
            this.gbestSet("rabatt_prozent", rabatt_prozent);

            this.getView().byId("input_rabatt_admin").bindValue({
                path: "viewModel>/rabatt_prozent",
                formatter:".formatProzent"
            });            

            this.newGesamtpreis();
        },

        onPressEuro: function () {
            let rabatt_input = this.getView().byId("input_rabatt_admin").getValue(),
                rabattsumme = this.formatPrice(rabatt_input);

            this.gbestSet("rabattsumme", rabattsumme);

            this.getView().byId("input_rabatt_admin").bindValue({
                path: "viewModel>/rabattsumme",
                formatter:".formatPrice"
            });            

            this.newGesamtpreis();
        },

        newGesamtpreis: function () {
            // Wenn Rabatt und Mehrkosten geändert wurden -> Gesamtpreis aktualisieren
            let input_rabatt = this.getView().byId("input_rabatt_admin").getValue(),
                input_mehrkosten = this.getView().byId("input_mehrkosten").getValue();

            if(input_rabatt && input_mehrkosten) {
                let gesamtpreis_neu = this.calculateGesamtpreis();
                this.getView().byId("input_gesamtpreis").setValue(gesamtpreis_neu);
                this.gbestSet("gesamtpreis", this.formatFloat(gesamtpreis_neu));
            }
        },

        calculateGesamtpreis: function () {
            let produktkosten = this.formatFloat(this.gbestGet("produktkosten")),
                rabattsumme = this.formatFloat(this.gbestGet("rabattsumme")),
                mehrkosten = this.formatFloat(this.gbestGet("mehrkosten"));

            return this.formatPrice((produktkosten - rabattsumme + mehrkosten));
        },

        onSelectLD: function (oEvent) {
            let LD = oEvent.getParameter("selectedItem");

            if (LD) {
                this.gbestSet("id_lieferdienst", LD.getKey());
            }
        },

        onSaveChanges: function () {
            let oInput = this.getView().byId("input_mehrkosten");
            oInput.fireSubmit({
                value: oInput.getValue()
            });
            //Auslesen der Eingabe
            let gbest_mehrkosten = this.formatFloat(this.gbestGet("mehrkosten")),
                gbest_gesamtpreis = this.formatFloat(this.gbestGet("gesamtpreis")),
                gbest_rabattsumme = this.formatFloat(this.gbestGet("rabattsumme")),                
                gbest_ld = this.gbestGet("id_lieferdienst"),
                gbest_anmerkungen = this.getView().byId("input_anmerkungen_admin").getValue(),
                gbest_datum = this.getView().byId("datepicker").getValue(),
                gbest_uhrzeit = this.getView().byId("timepicker").getValue();

			// Eingaben formatieren
                var gbest_datumuhrzeit = this.createTimestamp(gbest_datum, gbest_uhrzeit);
			
			//Sammeln der Daten in einem Array für das Back-End			
			var oNewDataModel={};

            oNewDataModel.Datumuhrzeit = gbest_datumuhrzeit;
            // oNewDataModel.IdGesamtbestellung = this.gbest_id;
            oNewDataModel.Mehrkosten = gbest_mehrkosten;
            // oNewDataModel.Admin = this.getOwnerComponent().currentUser;
            oNewDataModel.Anmerkungen = gbest_anmerkungen;
            oNewDataModel.Gesamtkosten = gbest_gesamtpreis;
            oNewDataModel.Rabatt = gbest_rabattsumme;            
            oNewDataModel.IdLieferdienst = gbest_ld;
			
			this.getView().getModel().update("/ZLK_BA_GBESTSet(guid'"+ this.gbest_id +"')", oNewDataModel, {
				method:"PUT",
				success: () => {
                    this.onNavBack();                    
                    this.odata.refresh();
                    MessageToast.show("Gesamtbestellung erfolgreich aktualisiert!");
				},
				error: () => {
                    MessageToast.show("Fehler beim Aktualisieren der Gesamtbestellung!");
                }                    
			});
        },

        onDeleteGbest: function () {
            // Gesamtbestellung und zugehörige Ebest löschen
            this.odata.remove("/ZLK_BA_GBESTSet(guid'"+ this.gbest_id +"')", {
                success: () => {
                    MessageToast.show("Die Gesamtbestellung wurde gelöscht");
                    this.odata.refresh();
                },
                error: () => {
                    MessageToast.show("Die Gesamtbestellung konnte nicht gelöscht werden!")
                }
            })
        }
        
    });
});