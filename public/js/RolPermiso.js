Ext.define('App.model.RolPermiso',{
    extend: 'Ext.data.Model',
    fields: [
        {name: 'id_rol', type: 'int'},
        {name: 'id_permiso', type: 'int'}
    ]
})

Ext.create('Ext.data.Store', {
    storeId: 'RolPermisoStore',
    model: 'App.model.RolPermiso',
    proxy: {
        type: 'rest',
        url: '/api/RolPermiso.php',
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


const createRolPermisoPanel = () => {
    return Ext.create('Ext.grid.Panel', {
        title: 'Roles y Permisos',
        store: Ext.getStore('RolPermisoStore'),
        itemId: 'RolPermisoGrid',
        layout: 'fit',
        plugins: {
            ptype: 'rowediting',
            clicksToEdit: 2
        },
        columns: [
            { text: 'ID Rol', width: 80, dataIndex: 'id_rol', editor: 'numberfield' },
            { text: 'ID Permiso', width: 120, dataIndex: 'id_permiso', editor: 'numberfield' }
        ],
        tbar: [
            {
                text: 'add',
                handler: () => {
                    const store = Ext.getStore('RolPermisoStore');
                    const newRecord = new App.model.RolPermiso({
                        id_rol: null,
                        id_permiso: null
                    });
                    store.insert(0, newRecord); // Insertar al inicio de la grilla
                    const grid = Ext.ComponentQuery.query('#RolPermisoGrid')[0];
                    if (grid && grid.plugins[0]) {
                        grid.plugins[0].startEdit(newRecord, 0); // Iniciar edición
                    }
                }
            },
            {
                text: 'update',
                handler: () => {
                    const store = Ext.getStore('RolPermisoStore');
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
                    const grid = Ext.ComponentQuery.query('#RolPermisoGrid')[0];
                    const selectedRecords = grid.getSelectionModel().getSelection();

                    if (selectedRecords.length > 0) {
                        Ext.Msg.confirm('Confirm Deletion', `Are you sure you want to delete ${selectedRecords.length} record(s)?`, (btn) => {
                            if (btn === 'yes') {
                                const store = Ext.getStore('RolPermisoStore');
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


window.createRolPermisoPanel = createRolPermisoPanel;
