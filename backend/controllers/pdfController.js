const db = require('../db');
const fs = require('fs').promises;
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const JsBarcode = require('jsbarcode');
const { createCanvas } = require('canvas');

function wrapText(text, font, fontSize, maxWidth) {
    const words = text.split(' ');
    let lines = [];
    let currentLine = '';

    for (let word of words) {
        const testLine = currentLine ? currentLine + ' ' + word : word;
        const testWidth = font.widthOfTextAtSize(testLine, fontSize);
        if (testWidth > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
}

function numeroALetras(num) {
    const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const especiales = [
        '', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'
    ];
    const decenas = [
        '', 'diez', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'
    ];
    const centenas = [
        '', 'cien', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'
    ];

    function convertir(n) {
        if (n === 0) return 'cero';
        if (n < 10) return unidades[n];
        if (n >= 11 && n <= 19) return especiales[n - 10];
        if (n === 10) return 'diez';
        if (n === 20) return 'veinte';
        if (n > 20 && n < 30) return 'veinti' + unidades[n % 10];
        if (n < 100) {
            if (n % 10 === 0) return decenas[Math.floor(n / 10)];
            return decenas[Math.floor(n / 10)] + ' y ' + unidades[n % 10];
        }
        if (n === 100) return 'cien';
        if (n < 200) return 'ciento ' + convertir(n % 100);
        if (n < 1000) {
            if (n % 100 === 0) return centenas[Math.floor(n / 100)];
            return centenas[Math.floor(n / 100)] + ' ' + convertir(n % 100);
        }
        if (n < 2000) return 'mil ' + convertir(n % 1000);
        if (n < 1000000) {
            const miles = Math.floor(n / 1000);
            const resto = n % 1000;
            let milesTexto = miles === 1 ? 'mil' : convertir(miles) + ' mil';
            return resto ? milesTexto + ' ' + convertir(resto) : milesTexto;
        }
        return '';
    }

    num = Number(num).toFixed(2);
    const [entero, decimal] = num.split('.');
    let texto = convertir(Number(entero)).trim();
    texto = texto.charAt(0).toUpperCase() + texto.slice(1);
    return `${texto} pesos ${decimal}/100 M.N.`;
}

// Función auxiliar para generar PDF con información del préstamo
const generarPDFPrestamo = async (id_prestamo) => {
    // Obtener información completa del préstamo
    const query = `
    SELECT 
      p.*,
      c.nombres, c.apellidoPaterno, c.apellidoMaterno,
      c.telPrincipal, c.calle, c.numero, c.colonia, c.cp, c.ciudad, c.estado, c.correo, c.adicional, c.domicilioAdicional1,
      e.nombre as empresa_nombre, e.domicilio as empresa_domicilio,
      e.ciudad as empresa_ciudad, e.estado as empresa_estado, e.cp as empresa_cp,
      e.rfc as empresa_rfc, e.telefonos as empresa_telefonos,
      e.correoContacto as empresa_correo, e.url as empresa_url,
      e.contratoNumero as empresa_contrato, e.contratoFecha as empresa_contratoFecha,
      pl.id as plazo_id,
      pl.nombre as plazo_nombre,
      pl.iva as plazo_iva,
      pl.interes as plazo_interes,
      pl.diasPlazo as plazo_diasPlazo,
      pl.diasComer as plazo_diasComer,
      pl.valorComercial as plazo_valorComercial,
      pl.almacenamientoPorc as plazo_almacenamientoPorc,
      pl.almacenamientoFijo as plazo_almacenamientoFijo,
      pl.almacenamientoIva as plazo_almacenamientoIva,
      pl.moraPorc as plazo_moraPorc,
      pl.\`mora$\` as plazo_moraPesos,
      pl.cat as plazo_cat,
      pl.cmt as plazo_cmt,
      pl.cdt as plazo_cdt,
      pl.tia as plazo_tia,
      u.nombre as ubicacion_nombre,
      cat.nombre as categoria_nombre,
      prod.descripcion as descripcion_articulo,
      prod.costo as precio_articulo,
      prod.precio as avaluo
    FROM prestamos p
    JOIN clientes c ON p.id_cliente = c.id
    JOIN empresas e ON p.id_empresa = e.id
    JOIN plazos pl ON p.id_plazo = pl.id
    JOIN ubicaciones u ON p.id_ubicacion = u.id
    JOIN categorias cat ON p.id_categoria = cat.id
    JOIN productos prod ON p.id_producto = prod.id
    WHERE p.id = ?
  `;

    const [prestamos] = await db.execute(query, [id_prestamo]);

    if (prestamos.length === 0) {
        throw new Error('Préstamo no encontrado');
    }

    const prestamo = prestamos[0];

    // Leer la plantilla PDF base
    const plantillaPath = path.join(__dirname, '../plantillas/Boleta_Base.pdf');
    const plantillaBytes = await fs.readFile(plantillaPath);

    // Cargar el documento PDF
    const pdfDoc = await PDFDocument.load(plantillaBytes);
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Obtener la primera página
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width, height } = firstPage.getSize();

    // Función para formatear fecha
    const formatearFecha = (fecha) => {
        if (!fecha) return '';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Función para formatear moneda
    const formatearMoneda = (cantidad) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(cantidad);
    };

    // Variables disponibles para usar en el PDF:
    const fontSize = 10;
    const titleFontSize = 12;

    // Variables con información del préstamo disponibles:
    // prestamo.empresa_nombre, prestamo.empresa_domicilio, prestamo.empresa_ciudad, etc.
    // prestamo.folio, prestamo.fecha_emision, prestamo.estado
    // prestamo.nombres, prestamo.apellidoPaterno, prestamo.apellidoMaterno
    // prestamo.telPrincipal, prestamo.calle, prestamo.numero, prestamo.colonia, etc.
    // prestamo.categoria_nombre, prestamo.ubicacion_nombre, prestamo.descripcion_articulo
    // prestamo.precio_articulo, prestamo.avaluo, prestamo.intereses, prestamo.almacenaje, prestamo.iva, prestamo.total
    // prestamo.plazo_nombre, prestamo.diasPlazo, prestamo.fecha_vencimiento, prestamo.fecha_comercializacion
    // prestamo.observaciones

    // Funciones auxiliares disponibles:
    // formatearFecha(fecha) - para formatear fechas
    // formatearMoneda(cantidad) - para formatear montos

    // Ejemplo de cómo añadir texto:
    // firstPage.drawText('Texto a mostrar', {
    //   x: 50,        // posición horizontal
    //   y: 500,       // posición vertical
    //   size: fontSize,
    //   font: helveticaFont,    // o helveticaBold para texto en negrita
    //   color: rgb(0, 0, 0),   // color negro
    // });

    // Aquí puedes añadir tu información personalizada manualmente
    firstPage.drawText(`${formatearFecha(prestamo.fecha_emision)}`, {
        x: 158,
        y: height - 48,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.folio}`, {
        x: 526,
        y: height - 52,
        size: fontSize - 1,
        font: helveticaBold,
        color: rgb(1, 0, 0)
    });

    firstPage.drawText(`${prestamo.empresa_nombre}`, {
        x: 355,
        y: height - 64,
        size: fontSize,
        font: helveticaBold,
        color: rgb(0, 0, 1)
    });

    // Domicilio completo: domicilio, ciudad, estado
    const domicilioCompleto = `${prestamo.empresa_domicilio}, ${prestamo.empresa_ciudad}, ${prestamo.empresa_estado}`;
    firstPage.drawText(domicilioCompleto, {
        x: 158,
        y: height - 75,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_rfc}`, {
        x: 47,
        y: height - 85,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_telefonos}`, {
        x: 176,
        y: height - 86,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_correo}`, {
        x: 328,
        y: height - 86,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.nombres} ${prestamo.apellidoPaterno} ${prestamo.apellidoMaterno || ''}`, {

        x: 110,
        y: height - 96,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Dirección del cliente: calle, numero, colonia, ciudad estado
    const direccionCliente = `${prestamo.calle}, ${prestamo.numero}, ${prestamo.colonia}, ${prestamo.ciudad} ${prestamo.estado}`;
    firstPage.drawText(direccionCliente, {
        x: 85,
        y: height - 106,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.telPrincipal}`, {
        x: 500,
        y: height - 106,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Correo del cliente
    firstPage.drawText(`${prestamo.correo || ''}`, {
        x: 85,
        y: height - 115.5,
        size: fontSize - 2,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Adicional
    firstPage.drawText(`${prestamo.adicional || ''}`, {
        x: 360,
        y: height - 115.5,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Domicilio adicional 1
    firstPage.drawText(`${prestamo.domicilioAdicional1 || ''}`, {
        x: 80,
        y: height - 124.5,
        size: fontSize - 2,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    //Intereses, IVA y total
    firstPage.drawText(`${prestamo.plazo_cat}`, {
        x: 27,
        y: height - 225,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.plazo_tia}`, {
        x: 80,
        y: height - 205,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.precio_articulo)}`, {
        x: 130,
        y: height - 187,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    const precioEnLetras = numeroALetras(prestamo.precio_articulo);
    const maxWidth1 = 50; // ancho máximo en puntos (ajusta según tu diseño)
    const startX1 = 125;
    let startY1 = height - 210;

    const descripcionLines1 = wrapText(precioEnLetras, helveticaFont, fontSize - 4, maxWidth1);

    descripcionLines1.forEach((line, idx) => {
        firstPage.drawText(line, {
            x: startX1,
            y: startY1 - (idx * (fontSize - 4 + 2)), // 2 puntos de espacio entre líneas
            size: fontSize - 4,
            font: helveticaFont,
            color: rgb(0, 0, 1)
        });
    });


    firstPage.drawText(`${formatearMoneda(prestamo.total)}`, {
        x: 208,
        y: height - 187,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    const totalEnLetras = numeroALetras(prestamo.total);
    const maxWidth2 = 85; // ancho máximo en puntos (ajusta según tu diseño)
    const startX2 = 190;
    let startY2 = height - 225;

    const descripcionLines2 = wrapText(totalEnLetras, helveticaFont, fontSize - 4, maxWidth2);

    descripcionLines2.forEach((line, idx) => {
        firstPage.drawText(line, {
            x: startX2,
            y: startY2 - (idx * (fontSize - 4 + 2)), // 2 puntos de espacio entre líneas
            size: fontSize - 4,
            font: helveticaFont,
            color: rgb(0, 0, 1)
        });
    });

    firstPage.drawText(`${prestamo.plazo_almacenamientoPorc}`, {
        x: 380,
        y: height - 187,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_vencimiento)}`, {
        x: 245,
        y: height - 286,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`99`, {
        x: 435,
        y: height - 287,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.refrendo)}`, {
        x: 510,
        y: height - 287,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.precio_articulo)}`, {
        x: 160,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.intereses)}`, {
        x: 230,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.almacenaje)}`, {
        x: 290,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.iva)}`, {
        x: 345,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.refrendo)}`, {
        x: 402,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.total)}`, {
        x: 455,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_vencimiento)}`, {
        x: 530,
        y: height - 361,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.plazo_cmt}`, {
        x: 172,
        y: height - 389,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.plazo_cdt}`, {
        x: 465,
        y: height - 389,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Imprimir descripción del producto con ajuste automático de línea
    const descripcion = prestamo.descripcion_articulo || '';
    const maxWidth = 320; // ancho máximo en puntos (ajusta según tu diseño)
    const startX = 20;
    let startY = height - 452;

    const descripcionLines = wrapText(descripcion, helveticaFont, fontSize, maxWidth);

    descripcionLines.forEach((line, idx) => {
        firstPage.drawText(line, {
            x: startX,
            y: startY - (idx * (fontSize + 2)), // 2 puntos de espacio entre líneas
            size: fontSize,
            font: helveticaFont,
            color: rgb(0, 0, 1)
        });
    });

    firstPage.drawText(`${formatearMoneda(prestamo.avaluo)}`, {
        x: 360,
        y: height - 455,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.precio_articulo)}`, {
        x: 435,
        y: height - 455,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    const avaluo= parseFloat(prestamo.avaluo);
    const precioArticulo = parseFloat(prestamo.precio_articulo);
    let avaluoPrestamo = (precioArticulo * 100) / avaluo;
    avaluoPrestamo = avaluoPrestamo.toFixed(2);
    firstPage.drawText(`${avaluoPrestamo}%`, {
        x: 525,
        y: height - 455,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearMoneda(prestamo.avaluo)}  ${numeroALetras(prestamo.avaluo)} `, {
        x: 110,
        y: height - 566,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${avaluoPrestamo}`, {
        x: 170,
        y: height - 578,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_comercializacion)}`, {
        x: 350,
        y: height - 578,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_vencimiento)}`, {
        x: 525,
        y: height - 578,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`X`, {
        x: 200,
        y: height - 590,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.plazo_iva}`, {
        x: 320,
        y: height - 620,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${domicilioCompleto}`, {
        x: 253,
        y: height - 662,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });
    
    firstPage.drawText(`${prestamo.empresa_telefonos}`, {
        x: 55,
        y: height - 673,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_correo}`, {
        x: 210,
        y: height - 673,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_url}`, {
        x: 475,
        y: height - 674,
        size: fontSize - 2,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_contrato}`, {
        x: 517,
        y: height - 707,
        size: fontSize - 1,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.empresa_contratoFecha)}`, {
        x: 40,
        y: height - 720,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${prestamo.empresa_nombre}`, {
        x: 57,
        y: height - 783,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_emision)}`, {
        x: 480,
        y: height - 780,
        size: fontSize + 2,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    firstPage.drawText(`${formatearFecha(prestamo.fecha_emision)}`, {
        x: 332,
        y: height - 806,
        size: fontSize,
        font: helveticaFont,
        color: rgb(0, 0, 1)
    });

    // Generar el PDF modificado
    const pdfBytes = await pdfDoc.save();

    return {
        pdfBytes,
        folio: prestamo.folio
    };
};

// Generar boleta PDF para un préstamo
const generarBoletaPrestamo = async (req, res) => {
    try {
        const { id_prestamo } = req.params;

        const { pdfBytes, folio } = await generarPDFPrestamo(id_prestamo);

        // Configurar headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="Boleta_${folio}.pdf"`);
        res.setHeader('Content-Length', pdfBytes.length);

        // Enviar el PDF
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error('Error al generar boleta PDF:', error);
        if (error.message === 'Préstamo no encontrado') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({
            message: 'Error interno del servidor al generar la boleta',
            error: error.message
        });
    }
};

// Generar boleta PDF para vista previa (sin descargar)
const previsualizarBoletaPrestamo = async (req, res) => {
    try {
        const { id_prestamo } = req.params;

        const { pdfBytes } = await generarPDFPrestamo(id_prestamo);

        // Configurar headers para vista en navegador
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Content-Length', pdfBytes.length);

        // Enviar el PDF
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error('Error al previsualizar boleta PDF:', error);
        if (error.message === 'Préstamo no encontrado') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({
            message: 'Error interno del servidor al previsualizar la boleta',
            error: error.message
        });
    }
};

// Obtener información básica del préstamo para confirmar antes de generar PDF
const obtenerInfoPrestamo = async (req, res) => {
    try {
        const { id_prestamo } = req.params;

        const query = `
      SELECT 
        p.id, p.folio, p.fecha_emision, p.estado,
        c.nombres, c.apellidoPaterno, c.apellidoMaterno,
        e.nombre as empresa_nombre
      FROM prestamos p
      JOIN clientes c ON p.id_cliente = c.id
      JOIN empresas e ON p.id_empresa = e.id
      WHERE p.id = ?
    `;

        const [prestamos] = await db.execute(query, [id_prestamo]);

        if (prestamos.length === 0) {
            return res.status(404).json({ message: 'Préstamo no encontrado' });
        }

        const prestamo = prestamos[0];
        const nombreCompleto = `${prestamo.nombres} ${prestamo.apellidoPaterno} ${prestamo.apellidoMaterno || ''}`;

        res.json({
            id: prestamo.id,
            folio: prestamo.folio,
            fecha_emision: prestamo.fecha_emision,
            estado: prestamo.estado,
            cliente: nombreCompleto,
            empresa: prestamo.empresa_nombre
        });

    } catch (error) {
        console.error('Error al obtener información del préstamo:', error);
        res.status(500).json({
            message: 'Error interno del servidor',
            error: error.message
        });
    }
};

// Función para generar código de barras
async function generarCodigoBarras(texto) {
    const canvas = createCanvas(200, 100);
    JsBarcode(canvas, texto, {
        format: "CODE128",
        width: 2,
        height: 80,
        displayValue: true,
        fontSize: 12,
        textMargin: 5
    });
    return canvas.toBuffer('image/png');
}

// Función para generar ticket de producto
async function generarPDFTicketProducto(idProducto) {
    // Consultar información del producto
    const query = `
        SELECT p.*, 
            c.nombre AS categoria_nombre, 
            u.nombre AS ubicacion_nombre,
            e.nombre AS empresa_nombre,
            e.domicilio AS empresa_domicilio,
            e.ciudad AS empresa_ciudad,
            e.estado AS empresa_estado,
            e.telefonos AS empresa_telefonos
        FROM productos p
        LEFT JOIN categorias c ON p.id_categoria = c.id
        LEFT JOIN ubicaciones u ON p.id_ubicacion = u.id
        LEFT JOIN empresas e ON p.id_empresa = e.id
        WHERE p.id = ?
    `;

    const [productos] = await db.execute(query, [idProducto]);

    if (productos.length === 0) {
        throw new Error('Producto no encontrado');
    }

    const producto = productos[0];

    // Crear nuevo documento PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([221.102362, 340.157480]); // Tamaño similar al PDF de referencia
    
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    const { width, height } = page.getSize();
    
    // Generar código de barras
    const codigoBarrasBuffer = await generarCodigoBarras(producto.id.toString());
    const codigoBarrasImage = await pdfDoc.embedPng(codigoBarrasBuffer);
    
    // Función para formatear fecha
    const formatearFecha = (fecha) => {
        if (!fecha) return '';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Función para formatear moneda
    const formatearMoneda = (cantidad) => {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(cantidad || 0);
    };

    // Configuración de fuentes
    const titleSize = 14;
    const normalSize = 10;
    const smallSize = 8;

    let yPosition = height - 30;

    // Título del ticket
    page.drawText('TICKET DE PRODUCTO', {
        x: (width - helveticaBold.widthOfTextAtSize('TICKET DE PRODUCTO', titleSize)) / 2,
        y: yPosition,
        size: titleSize,
        font: helveticaBold,
        color: rgb(0, 0, 0)
    });

    yPosition -= 25;

    // Información de la empresa
    if (producto.empresa_nombre) {
        page.drawText(producto.empresa_nombre, {
            x: (width - helveticaBold.widthOfTextAtSize(producto.empresa_nombre, normalSize)) / 2,
            y: yPosition,
            size: normalSize,
            font: helveticaBold,
            color: rgb(0, 0, 0)
        });
        yPosition -= 15;
    }

    if (producto.empresa_domicilio) {
        const direccion = `${producto.empresa_domicilio}, ${producto.empresa_ciudad || ''}, ${producto.empresa_estado || ''}`;
        page.drawText(direccion, {
            x: (width - helveticaFont.widthOfTextAtSize(direccion, smallSize)) / 2,
            y: yPosition,
            size: smallSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 12;
    }

    if (producto.empresa_telefonos) {
        page.drawText(`Tel: ${producto.empresa_telefonos}`, {
            x: (width - helveticaFont.widthOfTextAtSize(`Tel: ${producto.empresa_telefonos}`, smallSize)) / 2,
            y: yPosition,
            size: smallSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 20;
    }

    // Línea separadora
    page.drawLine({
        start: { x: 10, y: yPosition },
        end: { x: width - 10, y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    // Información del producto
    page.drawText('INFORMACIÓN DEL PRODUCTO', {
        x: (width - helveticaBold.widthOfTextAtSize('INFORMACIÓN DEL PRODUCTO', normalSize)) / 2,
        y: yPosition,
        size: normalSize,
        font: helveticaBold,
        color: rgb(0, 0, 0)
    });

    yPosition -= 20;

    // ID del producto
    page.drawText(`ID: ${producto.id}`, {
        x: 20,
        y: yPosition,
        size: normalSize,
        font: helveticaBold,
        color: rgb(0, 0, 0)
    });

    yPosition -= 15;

    // Folio
    if (producto.folio) {
        page.drawText(`Folio: ${producto.folio}`, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 15;
    }

    // Descripción
    page.drawText('Descripción:', {
        x: 20,
        y: yPosition,
        size: normalSize,
        font: helveticaBold,
        color: rgb(0, 0, 0)
    });
    yPosition -= 12;

    // Descripción del producto con ajuste de línea
    const descripcion = producto.descripcion || 'Sin descripción';
    const maxWidth = width - 40;
    const descripcionLines = wrapText(descripcion, helveticaFont, normalSize, maxWidth);

    descripcionLines.forEach((line) => {
        page.drawText(line, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 12;
    });

    yPosition -= 5;

    // Categoría
    if (producto.categoria_nombre) {
        page.drawText(`Categoría: ${producto.categoria_nombre}`, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 15;
    }

    // Ubicación
    if (producto.ubicacion_nombre) {
        page.drawText(`Ubicación: ${producto.ubicacion_nombre}`, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 15;
    }

    // Costo
    if (producto.costo) {
        page.drawText(`Costo: ${formatearMoneda(producto.costo)}`, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaFont,
            color: rgb(0, 0, 0)
        });
        yPosition -= 15;
    }

    // Precio
    if (producto.precio) {
        page.drawText(`Precio: ${formatearMoneda(producto.precio)}`, {
            x: 20,
            y: yPosition,
            size: normalSize,
            font: helveticaBold,
            color: rgb(0, 0, 0)
        });
        yPosition -= 20;
    }

    // Fecha de creación
    page.drawText(`Fecha: ${formatearFecha(new Date())}`, {
        x: 20,
        y: yPosition,
        size: smallSize,
        font: helveticaFont,
        color: rgb(0, 0, 0)
    });

    yPosition -= 25;

    // Código de barras
    const barcodeWidth = 160;
    const barcodeHeight = 60;
    page.drawImage(codigoBarrasImage, {
        x: (width - barcodeWidth) / 2,
        y: yPosition - barcodeHeight,
        width: barcodeWidth,
        height: barcodeHeight
    });

    yPosition -= barcodeHeight + 15;

    // ID del producto debajo del código de barras
    page.drawText(`ID: ${producto.id}`, {
        x: (width - helveticaFont.widthOfTextAtSize(`ID: ${producto.id}`, normalSize)) / 2,
        y: yPosition,
        size: normalSize,
        font: helveticaBold,
        color: rgb(0, 0, 0)
    });

    // Generar el PDF
    const pdfBytes = await pdfDoc.save();

    return {
        pdfBytes,
        nombre: `ticket_producto_${producto.id}.pdf`
    };
}

// Controlador para generar ticket de producto
const generarTicketProducto = async (req, res) => {
    try {
        const { id_producto } = req.params;

        const { pdfBytes, nombre } = await generarPDFTicketProducto(id_producto);

        // Configurar headers para descarga
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
        res.setHeader('Content-Length', pdfBytes.length);

        // Enviar el PDF
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error('Error al generar ticket de producto:', error);
        if (error.message === 'Producto no encontrado') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({
            message: 'Error interno del servidor al generar el ticket',
            error: error.message
        });
    }
};

// Controlador para previsualizar ticket de producto (mostrar en navegador)
const previsualizarTicketProducto = async (req, res) => {
    try {
        const { id_producto } = req.params;

        const { pdfBytes } = await generarPDFTicketProducto(id_producto);

        // Configurar headers para vista en navegador
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Content-Length', pdfBytes.length);

        // Enviar el PDF
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error('Error al previsualizar ticket de producto:', error);
        if (error.message === 'Producto no encontrado') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({
            message: 'Error interno del servidor al previsualizar el ticket',
            error: error.message
        });
    }
};

module.exports = {
    generarBoletaPrestamo,
    previsualizarBoletaPrestamo,
    obtenerInfoPrestamo,
    generarTicketProducto,
    previsualizarTicketProducto,
    generarPDFTicketProducto
};