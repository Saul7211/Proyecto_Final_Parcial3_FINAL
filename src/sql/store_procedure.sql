-- 7) PROCEDIMIENTOS ALMACENADOS ------------------------------

/* Valida que exista stock suficiente; si no → error 45000 */
CREATE PROCEDURE sp_validar_stock(IN p_idProducto INT, IN p_cantidad INT)
BEGIN
  DECLARE v_stock INT;
  SELECT stock INTO v_stock FROM producto WHERE id = p_idProducto FOR UPDATE;
  IF v_stock IS NULL THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Producto no encontrado';
  END IF;
  IF v_stock < p_cantidad THEN
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Stock insuficiente';
  END IF;
END $$

/* Inserta cabecera de venta y devuelve id generado */
CREATE PROCEDURE sp_insert_venta_cabecera(IN p_clienteId INT, OUT p_idVenta INT)
BEGIN
  INSERT INTO venta (cliente_id)
  VALUES (p_clienteId);
  SET p_idVenta = LAST_INSERT_ID();
END $$

/* Inserta una línea de detalle */
CREATE PROCEDURE sp_insert_detalle_venta(
    IN p_idVenta INT,
    IN p_idProducto INT,
    IN p_cantidad INT,
    IN p_precio DECIMAL(10,2))
BEGIN
  DECLARE v_linea INT;
  SELECT COALESCE(MAX(linea),0)+1 INTO v_linea FROM detalle_venta WHERE id_venta = p_idVenta;
  INSERT INTO detalle_venta (id_venta,linea,id_producto,cantidad,precio_unitario)
  VALUES (p_idVenta,v_linea,p_idProducto,p_cantidad,p_precio);
END $$

/* Descuenta stock (ya validado) */
CREATE PROCEDURE sp_descontar_stock(IN p_idProducto INT, IN p_cantidad INT)
BEGIN
  UPDATE producto
    SET stock = stock - p_cantidad
  WHERE id = p_idProducto;
END $$

/* Genera factura: número (YYYYMMDD-ventaId) y clave de acceso dummy */
CREATE PROCEDURE sp_insert_factura(IN p_idVenta INT, OUT p_idFactura INT)
BEGIN
  DECLARE v_numero VARCHAR(50);
  DECLARE v_clave  VARCHAR(64);
  SET v_numero = CONCAT(DATE_FORMAT(NOW(),'%Y%m%d'),'-',p_idVenta);
  SET v_clave  = SHA2(CONCAT(v_numero,NOW(),RAND()),256);

  INSERT INTO factura (id_venta,numero,clave_acceso)
  VALUES (p_idVenta,v_numero,v_clave);

  SET p_idFactura = LAST_INSERT_ID();

  UPDATE venta SET estado='EMITIDA' WHERE id = p_idVenta;
END $$

DELIMITER ;
