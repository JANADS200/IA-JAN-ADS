// netlify/functions/lanzador_meta_ads.js (Ejecución Completa con 15 Estructuras y Subida de Creativos)

const axios = require('axios');
const multipart = require('parse-multipart-formdata'); // Requisito: npm install parse-multipart-formdata

// Función auxiliar para subir el creativo visual (Imagen/Video) a Meta Ads
const uploadCreativeToMeta = async (token, idCuenta, creativeFile) => {
    // 1. Convertir el Buffer del archivo a base64
    const fileBase64 = creativeFile.buffer.toString('base64');

    // 2. Llamada a la API de Subida de Archivos (adimages)
    const uploadURL = `https://graph.facebook.com/v18.0/act_${idCuenta}/adimages`;
    
    const uploadData = {
        bytes: fileBase64,
        filename: creativeFile.filename,
    };

    try {
        const response = await axios.post(uploadURL, uploadData, {
            params: { access_token: token }
        });

        // 3. Retornar el Hash de la imagen subida
        return response.data.images[0].hash; 

    } catch (error) {
        console.error("Error al subir el creativo a Meta:", error.response ? error.response.data : error.message);
        // Mostrar un error más detallado si es posible
        throw new Error(`Fallo al subir creativo visual a Meta Ads. Código de error: ${error.response?.data?.error?.code || 'Desconocido'}`);
    }
};


exports.handler = async (event, context) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: "Método no permitido" };
    }
    
    // --- 1. PROCESAR EL FORMULARIO MULTIPART (Archivos y Datos) ---
    const boundary = multipart.getBoundary(event.headers['content-type']);
    const parts = multipart.parse(Buffer.from(event.body, 'base64'), boundary);

    // Extraer el JSON de los datos de la campaña (incluye el token y los copies editados)
    const adSetDataPart = parts.find(p => p.name === 'adSetData');
    if (!adSetDataPart) {
        return { statusCode: 400, body: JSON.stringify({ error: "No se encontraron los datos de la campaña (adSetData)." }) };
    }
    const { 
        token, 
        idCuenta, 
        presupuestoTotal, 
        metodologia_elegida, 
        pageId, 
        pixelId, 
        websiteUrl,
        whatsappId,
        editedCreatives // Array de 3 objetos con los copies editados
    } = JSON.parse(adSetDataPart.data.toString());

    // Extraer los archivos subidos (se esperan 3, nombrados creativo_file_0, _1, _2)
    const creativeFiles = parts.filter(p => p.name.startsWith('creativo_file_'));
    
    if (creativeFiles.length < 1) {
         return { statusCode: 400, body: JSON.stringify({ error: "No se encontró ningún archivo creativo. Debes subir al menos 1." }) };
    }
    
    // --- 2. PREPARACIÓN DE LA CAMPAÑA Y VALIDACIONES ---
    try {
        if (!token || !idCuenta || !pageId) {
            return { statusCode: 400, body: JSON.stringify({ error: "Faltan activos de Meta Ads (Token, ID Cuenta o ID Página)." }) };
        }

        // --- 3. CREACIÓN DE LA CAMPAÑA BASE (CBO) ---
        const campaignName = `IAJANADS | ${metodologia_elegida.toUpperCase()} | ${new Date().toLocaleDateString()}`;
        const campaignData = {
            name: campaignName,
            objective: 'OUTCOME_SALES', 
            status: 'PAUSED', 
            special_ad_categories: [],
            buying_type: 'AUCTION',
            promoted_object: pixelId ? { pixel_id: pixelId, custom_event_type: 'PURCHASE' } : undefined,
        };

        const createCampaignURL = `https://graph.facebook.com/v18.0/act_${idCuenta}/campaigns`;
        const campaignResponse = await axios.post(createCampaignURL, campaignData, {
            params: { access_token: token }
        });
        const campaignId = campaignResponse.data.id;

        // --- 4. DETERMINAR ESTRUCTURA DE AD SETS SEGÚN METODOLOGÍA (15 Casos) ---
        let adSetsStructure = [];
        const budget = (pct) => Math.floor(presupuestoTotal * pct) * 100;

        // Lógica para asignar los 3 creativos a los Ad Sets
        const getCreativeIndex = (i, totalAdSets) => {
            if (i === 0) return 0; // Primer Ad Set = Creativo 1 (Frío)
            if (totalAdSets > 2 && i === Math.floor(totalAdSets / 2)) return 1; // Medio = Creativo 2 (Tibio)
            if (i === totalAdSets - 1) return 2; // Último Ad Set = Creativo 3 (Caliente)
            return (i % 3); // Distribución cíclica si hay más de 3 Ad Sets
        };


        switch (metodologia_elegida) {
            
            case 'atlas':
                adSetsStructure = [
                    { name: 'F1 | ASC Base', optimization_goal: 'PURCHASE', budget: budget(0.70) },
                    { name: 'F2 | Retargeting 7-30d', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                    { name: 'F3 | Test LAL High Value', optimization_goal: 'PURCHASE', budget: budget(0.10) },
                ];
                break;
            
            case 'platinum':
                adSetsStructure = [
                    { name: 'F1 | Prospección Fría CBO', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                    { name: 'F2 | Recalentamiento Dinámico', optimization_goal: 'PURCHASE', budget: budget(0.40) },
                    { name: 'F3 | Cierre Platinum Urgencia', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                ];
                break;
            
            case 'esfera':
                adSetsStructure = [
                    { name: 'F1 | Top Funnel Interacción', optimization_goal: 'VIDEO_VIEWS', budget: budget(0.10) },
                    { name: 'F2 | Venta LAL 1%', optimization_goal: 'PURCHASE', budget: budget(0.35) },
                    { name: 'F2 | Venta Intereses Apilados', optimization_goal: 'PURCHASE', budget: budget(0.40) },
                    { name: 'F3 | Retargeting Caliente', optimization_goal: 'PURCHASE', budget: budget(0.10) },
                    { name: 'F3 | Retargeting Tibio', optimization_goal: 'PURCHASE', budget: budget(0.05) },
                ];
                break;

            case 'closing_lab':
                adSetsStructure = [
                    { name: 'F1 | Microtest | LAL + Amplia', optimization_goal: 'MESSAGES', budget: budget(0.20) },
                    { name: 'F2 | Escalado Tibio | LAL 2%', optimization_goal: 'PURCHASE', budget: budget(0.25) },
                    { name: 'F3 | Cierre Directo | Carrito', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                    { name: 'F4 | Cierre Extremo | Urgencia', optimization_goal: 'MESSAGES', budget: budget(0.15) },
                    { name: 'F5 | Retargeting Emocional', optimization_goal: 'PURCHASE', budget: budget(0.10) },
                ];
                break;

            case 'valhalla':
                adSetsStructure = [
                    { name: 'G1 | Prospección por Valor', optimization_goal: 'VALUE', budget: budget(0.60) },
                    { name: 'G2 | Re-Enganche Clientes Inactivos', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                    { name: 'G3 | Upsell Automático', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                ];
                break;

            case 'barbell':
                adSetsStructure = [
                    { name: 'Estable (80%) | CBO Probado', optimization_goal: 'PURCHASE', budget: budget(0.80) },
                    { name: 'Experimental (20%) | Testeo Rápido', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                ];
                break;

            case 'andromeda':
                adSetsStructure = [
                    { name: 'F1 | Microexperimentación (ABO)', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                    { name: 'F2 | Consolidación (CBO)', optimization_goal: 'PURCHASE', budget: budget(0.50) },
                    { name: 'F3 | Expansión LAL 1-10%', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                ];
                break;

            case 'sniper':
                adSetsStructure = [
                    { name: 'G1 | Retargeting Caliente 4 Audiencias', optimization_goal: 'MESSAGES', budget: budget(0.70) },
                    { name: 'G2 | Alto Impacto Testimonio', optimization_goal: 'MESSAGES', budget: budget(0.30) },
                ];
                break;

            case 'hammer':
                adSetsStructure = [
                    { name: 'G1 | Top Funnel | Concienciación', optimization_goal: 'VIDEO_VIEWS', budget: budget(0.20) },
                    { name: 'G2 | Mid Funnel | Consideración', optimization_goal: 'VIEW_CONTENT', budget: budget(0.30) },
                    { name: 'G3 | Bottom Funnel | Conversión', optimization_goal: 'PURCHASE', budget: budget(0.50) },
                ];
                break;

            case 'triple_ataque':
                adSetsStructure = [
                    { name: 'A1 | Dolor (Prospección)', optimization_goal: 'PURCHASE', budget: budget(0.40) },
                    { name: 'A2 | Solución (Mid Funnel)', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                    { name: 'A3 | Oferta Explosiva (Retargeting)', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                ];
                break;

            case 'closer_machine':
                adSetsStructure = [
                    { name: 'G1 | Generación de Chats (Lead Magnet)', optimization_goal: 'MESSAGES', budget: budget(0.50) },
                    { name: 'G2 | Validación por IA (Inactivos)', optimization_goal: 'MESSAGES', budget: budget(0.30) },
                    { name: 'G3 | Cierre Manual/Closer (Interacción Bot)', optimization_goal: 'MESSAGES', budget: budget(0.20) },
                ];
                break;

            case 'power_funnel':
                adSetsStructure = [
                    { name: 'G1 | Captación de Leads (Lead Magnet)', optimization_goal: 'LEAD_GENERATION', budget: budget(0.40) },
                    { name: 'G2 | Nutrición (Tráfico/VV)', optimization_goal: 'VIEW_CONTENT', budget: budget(0.20) },
                    { name: 'G3 | Conversión Final (Oferta)', optimization_goal: 'PURCHASE', budget: budget(0.40) },
                ];
                break;

            case 'hercules':
                const herculesBudget = budget(1.0) / 8;
                adSetsStructure = Array(8).fill(null).map((_, i) => ({
                    name: `ABO | Prospección Detallada ${i + 1}`,
                    optimization_goal: 'PURCHASE',
                    budget: herculesBudget 
                }));
                break;

            case 'laser':
                adSetsStructure = [
                    { name: 'Capa 1 | Core Específico (Prospección)', optimization_goal: 'PURCHASE', budget: budget(0.50) },
                    { name: 'Capa 2 | LAL 1% Compradores', optimization_goal: 'PURCHASE', budget: budget(0.30) },
                    { name: 'Capa 3 | Exclusión Estricta (Retargeting)', optimization_goal: 'PURCHASE', budget: budget(0.20) },
                ];
                break;

            case 'saturacion':
                const saturacionBudget = budget(1.0) / 9;
                adSetsStructure = Array(9).fill(null).map((_, i) => ({
                    name: `Saturación Nivel ${i + 1}`,
                    optimization_goal: 'PURCHASE',
                    budget: saturacionBudget 
                }));
                break;

            default:
                adSetsStructure = [
                    { name: 'Básica | Prospección Amplia', optimization_goal: 'PURCHASE', budget: budget(0.60) },
                    { name: 'Básica | Retargeting', optimization_goal: 'PURCHASE', budget: budget(0.40) },
                ];
        }

        const adSetIds = [];
        const totalAdSets = adSetsStructure.length;
        
        // --- 5. SUBIR CREATIVOS Y CREAR AD SETS/ADS ---
        for (let i = 0; i < totalAdSets; i++) {
            
            const adSetTemplate = adSetsStructure[i];
            
            // Asignar el creativo (0, 1 o 2)
            const creativeIndex = getCreativeIndex(i, totalAdSets);
            const adDataFromUser = editedCreatives[creativeIndex] || editedCreatives[0];
            const fileToUpload = creativeFiles.find(f => f.name === `creativo_file_${creativeIndex}`);

            if (!fileToUpload) {
                // Si falta el archivo (aunque el frontend lo exige)
                throw new Error(`Falta el archivo visual para el anuncio #${creativeIndex + 1} (${adDataFromUser.nombre_anuncio})`);
            }

            // A. Subir el creativo visual y obtener el Hash
            const imageHash = await uploadCreativeToMeta(token, idCuenta, fileToUpload);

            // B. Creación del Ad Set
            const isWhatsApp = adSetTemplate.optimization_goal === 'MESSAGES' && whatsappId;
            const adSetData = {
                name: adSetTemplate.name,
                campaign_id: campaignId,
                status: 'PAUSED',
                daily_budget: adSetTemplate.budget,
                bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
                billing_event: 'IMPRESSIONS',
                optimization_goal: adSetTemplate.optimization_goal,
                // NOTA: Se mantiene la segmentación genérica para la v1.0
                targeting: { geo_locations: { countries: ['CO', 'EC', 'PE'] }, age_max: 65, age_min: 18 },
                promoted_object: (pixelId && !isWhatsApp) ? { 
                    pixel_id: pixelId, 
                    custom_event_type: adSetTemplate.optimization_goal === 'VALUE' ? 'PURCHASE' : adSetTemplate.optimization_goal 
                } : undefined,
                destination_type: isWhatsApp ? 'MESSENGER' : 'WEBSITE',
                messenger_destination: isWhatsApp ? { destination_type: 'WHATSAPP', page_id: pageId } : undefined,
                attribution_spec: [{ event_type: 'CLICK', window_days: 7 }, { event_type: 'IMPRESSION', window_days: 1 }]
            };

            const createAdSetURL = `https://graph.facebook.com/v18.0/act_${idCuenta}/adsets`;
            const adSetResponse = await axios.post(createAdSetURL, adSetData, {
                params: { access_token: token }
            });

            const adSetId = adSetResponse.data.id;
            adSetIds.push({ 
                id: adSetId, 
                name: adSetTemplate.name, 
                budget: adSetTemplate.budget, 
                optimization_goal: adSetTemplate.optimization_goal 
            });
            
            // C. Creación del Creativo (AdCreative) con el Copy/Título generado por la IA
            const adName = `${adSetTemplate.name} | ${adDataFromUser.nombre_anuncio}`;
            const ctaValue = adDataFromUser.llamado_a_accion;

            const creativeData = {
                name: `${adName} Creative`,
                object_story_spec: {
                    page_id: pageId,
                    link_data: {
                        image_hash: imageHash, // <--- HASH DE LA IMAGEN SUBIDA
                        link: websiteUrl,
                        message: adDataFromUser.copy_principal, // <--- COPY PRINCIPAL
                        caption: adDataFromUser.descripcion_ad, // <--- DESCRIPCIÓN
                        name: adDataFromUser.titulo_headline, // <--- TÍTULO
                        call_to_action: {
                            type: ctaValue, // <--- CTA GENERADO/EDITADO
                            value: { link: websiteUrl }
                        }
                    }
                }
            };

            const creativeResponse = await axios.post(`https://graph.facebook.com/v18.0/act_${idCuenta}/adcreatives`, creativeData, {
                params: { access_token: token }
            });
            const creativeId = creativeResponse.data.id;

            // D. Creación del Anuncio (Ad)
            const adData = {
                name: adName,
                adset_id: adSetId,
                creative: { creative_id: creativeId },
                status: 'PAUSED',
            };
            
            await axios.post(`https://graph.facebook.com/v18.0/act_${idCuenta}/ads`, adData, {
                params: { access_token: token }
            });
        }

        // --- 6. RESPUESTA DE ÉXITO ---
        return {
            statusCode: 200,
            body: JSON.stringify({
                message: `Campaña ${campaignName} (ID: ${campaignId}) y ${adSetIds.length} Ad Sets creados.`,
                campaignId: campaignId,
                adSets: adSetIds,
            }),
        };

    } catch (error) {
        console.error("Error completo al lanzar Meta Ads:", error.response ? error.response.data : error.message);
        const errorMessage = error.response ? JSON.stringify(error.response.data) : error.message;

        return {
            statusCode: 500,
            body: JSON.stringify({ error: `Error en la API de Meta Ads: ${errorMessage}` }),
        };
    }
};