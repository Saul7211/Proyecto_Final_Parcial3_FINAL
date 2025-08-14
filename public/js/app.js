Ext.onReady(() => {
    
    const categoriaPanel = createCategoriaPanel();
    const detalleVentaPanel = createDetalleVentaPanel();
    const facturaPanel = createFacturaPanel();
    const permisoPanel = createPermisoPanel();
    const personaJuridicaPanel = createPersonaJuridicaPanel();
    const personaNaturalPanel = createPersonaNaturalPanel();
    const productoPanel = createProductoPanel(); 
    const productoDigitalPanel = createProductoDigitalPanel();
    const productoFisicoPanel = createProductoFisicoPanel();
    const rolPanel = createRolPanel();
    const rolPermisoPanel = createRolPermisoPanel();
    const usuarioPanel = createUsuarioPanel();
    const ventaPanel = createVentaPanel();

    const mainCard = Ext.create('Ext.Panel', {
        id: 'mainCardPanel',
        layout: 'card', 
        region: 'center', 
        items: [
            categoriaPanel,
            detalleVentaPanel,
            facturaPanel,
            permisoPanel,
            personaJuridicaPanel,
            personaNaturalPanel,
            productoPanel,            
            productoDigitalPanel,
            productoFisicoPanel,
            rolPanel,
            rolPermisoPanel,
            usuarioPanel,
            ventaPanel
        ]
    });

    Ext.create('Ext.container.Viewport', {
        id: "mainViewport",
        layout: 'border',
        items: [
            {
                region: 'north',
                xtype: 'toolbar',
                items: [
                    {
                        text: 'Usuarios',
                        handler: () => mainCard.getLayout().setActiveItem(usuarioPanel)
                    },
                    {
                        text: 'Categorías',
                        handler: () => mainCard.getLayout().setActiveItem(categoriaPanel)
                    },
                    {
                        text: 'Detalle de Ventas',
                        handler: () => mainCard.getLayout().setActiveItem(detalleVentaPanel)
                    },
                    {
                        text: 'Facturas',
                        handler: () => mainCard.getLayout().setActiveItem(facturaPanel)
                    },
                    {
                        text: 'Permisos',
                        handler: () => mainCard.getLayout().setActiveItem(permisoPanel)
                    },
                    {
                        text: 'Personas Jurídicas',
                        handler: () => mainCard.getLayout().setActiveItem(personaJuridicaPanel)
                    },
                    {
                        text: 'Personas Naturales',
                        handler: () => mainCard.getLayout().setActiveItem(personaNaturalPanel)
                    },
                    {
                        text: 'Productos',
                        handler: () => mainCard.getLayout().setActiveItem(productoPanel) // ✅ Ahora existe
                    },
                    {
                        text: 'Productos Digitales',
                        handler: () => mainCard.getLayout().setActiveItem(productoDigitalPanel)
                    },
                    {
                        text: 'Productos Físicos',
                        handler: () => mainCard.getLayout().setActiveItem(productoFisicoPanel)
                    },
                    {
                        text: 'Roles',
                        handler: () => mainCard.getLayout().setActiveItem(rolPanel)
                    },
                    {
                        text: 'RolesPermiso',
                        handler: () => mainCard.getLayout().setActiveItem(rolPermisoPanel)
                    },
                    {
                        text: 'Ventas',
                        handler: () => mainCard.getLayout().setActiveItem(ventaPanel)
                    }
                ]
            },
            mainCard
        ]
    });
});
