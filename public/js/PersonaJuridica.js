Ext.define('App.model.PersonaJuridica',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_cliente', type: 'int'},
        {name: 'razon_social', type: 'string'},
        {name: 'ruc', type: 'string'},
        {name: 'representante_legal', type: 'string'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'PersonaJuridicaStore',
    model: 'App.model.PersonaJuridica',
    proxy: {
        type: 'rest',
        url: '/api/PersonaJuridica.php',
        reader: {
            type: 'json',
            rootProperty: 'data'
        },
        writer:{
            type: 'json',
            rootProperty: 'data',
            writeAllFields: true
        },
        appendId: false
    },
    autoLoad: true,
    autoSync: false
});

const createPersonaJuridicaPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Personas Jurídicas',
        store: Ext.getStore('PersonaJuridicaStore'),
        itemId: 'PersonaJuridicaGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID', width: 80, dataIndex: 'id_cliente' },
            { text: 'Razón Social', width: 120, dataIndex: 'razon_social', editor: 'textfield' },
            { text: 'RUC', width: 120, dataIndex: 'ruc', editor: 'textfield' },
            { text: 'Representante Legal', width: 120, dataIndex: 'representante_legal', editor: 'textfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('PersonaJuridicaStore');
                    const newRecord = new App.model.PersonaJuridica({
                        id_cliente: null,
                        razon_social: '',
                        ruc: '',
                        representante_legal: ''
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#PersonaJuridicaGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('PersonaJuridicaStore');
                    if (store.getModifiedRecords().length > 0) {
                        store.sync({
                            success: () => {
                                Ext.Msg.alert('Success', 'Changes have been saved correctly.');
                            },
                            failure: (batch) => {
                                let errorMsg = 'Could not save all changes. Details:';
                                batch.exceptions.forEach((exception) => {
                                    errorMsg += `<br>- ${exception.getError().msg}`;
                                });
                                Ext.Msg.alert('Error', errorMsg);
                                store.rejectChanges(); // Revertir cambios en caso de error
                            }
                        });
                    } else {
                        Ext.Msg.alert('Info', 'No records to update.');
                    }
                }
            },
            {
                text: 'delete',
                handler: () => {
                    const grid = Ext.ComponentQuery.query('#PersonaJuridicaGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('PersonaJuridicaStore');
                                store.remove(selectedRecords);
                                store.sync({
                                    success: () => {
                                        Ext.Msg.alert('Success', 'Record(s) deleted correctly.');
                                    },
                                    failure: () => {
                                        Ext.Msg.alert('Error', 'Could not delete the record(s).');
                                        store.rejectChanges(); // Revertir si falla
                                    }
                                });
                            }
                        });
                    } else {
                        Ext.Msg.alert('Info', 'Please select at least one row to delete.');
                    }
                }
            }
        ]
    });
}
window.createPersonaJuridicaPanel = createPersonaJuridicaPanel;
