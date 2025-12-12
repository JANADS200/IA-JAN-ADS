// netlify/functions/generar_plan.js (Estrategia Completa y Generación de Copys JSON)

import { GoogleGenAI } from '@google/genai';

exports.handler = async (event, context) => {
    
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    if (!GEMINI_API_KEY) {
        return { statusCode: 500, body: JSON.stringify({ error: "GEMINI_API_KEY no está configurada." }) };
    }
    const ai = new GoogleGenAI(GEMINI_API_KEY); 
    
    // --- FUNCIÓN PARA SELECCIONAR LA METODOLOGÍA ÓPTIMA (Basado en el input de Negocio) ---
    const get_metodologia_optima = (negocio) => {
        const negocioLower = negocio.toLowerCase();

        if (negocioLower.includes('e-commerce') || negocioLower.includes('tienda online') || negocioLower.includes('productos físicos')) {
            if (negocioLower.includes('alto valor') || negocioLower.includes('alto volumen')) {
                return { nombre: 'ATLAS (Advantage+ Automation)', justificacion: 'La alta demanda de productos físicos se beneficia de la automatización avanzada de Meta (Advantage+) para optimizar grandes catálogos y ROAS.' };
            }
            return { nombre: 'PLATINUM AGENCY 12.0', justificacion: 'Estructura robusta de 3 fases que minimiza el riesgo y maximiza la estabilidad para la mayoría de tiendas online.' };
        } 
        
        if (negocioLower.includes('curso') || negocioLower.includes('infoproducto') || negocioLower.includes('lanzamiento')) {
            if (negocioLower.includes('alto ticket') || negocioLower.includes('alto valor')) {
                return { nombre: 'THE CLOSING LAB (Mega Estructura)', justificacion: 'Estrategia de alta presión y microexperimentación diseñada para embudos de cierre rápido y lanzamientos agresivos.' };
            }
            return { nombre: 'POWER FUNNEL', justificacion: 'Ideal para educar al prospecto (Lead Magnet) y nutrirlo antes de la venta, optimizando la conversión de infoproductos.' };
        }
        
        if (negocioLower.includes('servicio') || negocioLower.includes('b2b') || negocioLower.includes('ticket alto') || negocioLower.includes('asesoría')) {
            return { nombre: 'SNIPER (Cierre WhatsApp)', justificacion: 'Estructura enfocada en la calidad del lead y el cierre humano, esencial cuando la venta requiere una conversación o cotización.' };
        }

        if (negocioLower.includes('suscripción') || negocioLower.includes('saas') || negocioLower.includes('recurrente')) {
             return { nombre: 'MÉTODO ESFERA', justificacion: 'Estructura enfocada en el LTV (Valor de Vida del Cliente) y la retención, crucial para modelos de suscripción.' };
        }
        
        return { nombre: 'BARBELL STRATEGY', justificacion: 'Ofrece un equilibrio seguro (80%) y la capacidad de experimentar (20%) para encontrar el mejor camino sin grandes riesgos.' };
    };


    try {
        const body = JSON.parse(event.body);
        const { negocio, publico, presupuestoTotal, metodologia_elegida } = body;

        let estructura_base = '';
        let ranking_info = {};
        
        const recomendacion = get_metodologia_optima(negocio);


        // --- LÓGICA CONDICIONAL DE METODOLOGÍAS (15 Casos) ---
        switch (metodologia_elegida) {
            
            // 1. ATLAS (Advantage+ Automation)
            case 'atlas':
                ranking_info = { ranking: 1, pep: '97%', enfoque: 'Automatización Avanzada.', uso_ideal: 'E-commerce con catálogo extenso y datos robustos.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: ATLAS (Advantage+ Automation).
- **Fase 1 (70% Presupuesto):** Campaña Advantage+ Shopping (ASC) Base (Audiencia Amplia, Objetivo Venta/Compra).
- **Fase 2 (20% Presupuesto):** Retargeting manual (Visitantes Web 7-30 días, Carrito Abandonado).
- **Fase 3 (10% Presupuesto):** Pruebas de Audiencias de Valor (Lookalike 1% Compradores de Alto Valor).`;
                break;
            
            // 2. PLATINUM AGENCY 12.0
            case 'platinum':
                ranking_info = { ranking: 2, pep: '95%', enfoque: 'Máxima Estabilidad y Control.', uso_ideal: 'Agencias y marcas consolidadas que requieren mínima predicibilidad.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: PLATINUM AGENCY 12.0.
- **Fase 1 (30%):** Prospección Fría CBO (3 Ad Sets de Intereses/LAL 1%).
- **Fase 2 (40%):** Recalentamiento Dinámico (Catálogo y Video Views 75%).
- **Fase 3 (30%):** Cierre Platinum (Oferta agresiva y escasez).`;
                break;
            
            // 3. MÉTODO ESFERA
            case 'esfera':
                ranking_info = { ranking: 3, pep: '92%', enfoque: 'Enfoque en LTV y Recurrencia.', uso_ideal: 'Suscripciones, SaaS, o productos que buscan alto Valor de Vida (LTV).' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: MÉTODO ESFERA (Segmentación Fina).
- **F1 (10%):** Top Funnel Interacción (Concienciación).
- **F2 (75%):** Venta y Conversiones (LAL y Intereses Apilados).
- **F3 (15%):** Retargeting de 3 capas (Caliente, Tibio, Frío).`;
                break;

            // 4. MEGA ESTRUCTURA "THE CLOSING LAB"
            case 'closing_lab':
                ranking_info = { ranking: 4, pep: '88%', enfoque: 'Microexperimentación y Cierre Final.', uso_ideal: 'Lanzamientos de infoproductos o servicios de alto valor con urgencia.' };
                estructura_base = `### MEGA ESTRUCTURA: "THE CLOSING LAB" (5 Fases de Cierre)
- **FASE 1 – MICROEXPERIMENTACIÓN (TEST RÁPIDO):** Campaña 1. Objetivo Mensajes/Leads.
- **FASE 2 – ESCALADO TIBIO (MID FUNNEL):** Campaña 2. Objetivo Conversiones.
- **FASE 3 – CIERRE DIRECTO (BOTTOM FUNNEL):** Campaña 3. Público CALIENTES (Carrito, Inicio Pago).
- **FASE 4 – CIERRE EXTREMO (PRESIÓN FINAL):** Campaña 4. Mensajes con Urgencia Extrema.
- **FASE 5 – RETARGETING EMOCIONAL:** Campaña 5. Historias y Garantías.`;
                break;

            // 5. VALHALLA (LTV Funnel)
            case 'valhalla':
                ranking_info = { ranking: 5, pep: '85%', enfoque: 'Optimización de Valor.', uso_ideal: 'E-commerce o aplicaciones con múltiples niveles de productos para maximizar ganancias.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: VALHALLA (LTV Funnel - Valor de Vida del Cliente).
- **G1:** Prospección por Valor (Optimization Goal: VALUE, LAL Highest Value).
- **G2:** Re-Enganche de Cartera (Clientes Inactivos).
- **G3:** Upsell Automático (Clientes Recientes).`;
                break;

            // 6. BARBELL STRATEGY
            case 'barbell':
                ranking_info = { ranking: 6, pep: '80%', enfoque: 'Crecimiento Equilibrado.', uso_ideal: 'Cualquier negocio que necesite estabilidad (80%) y experimentación (20%).' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: BARBELL STRATEGY.
- **Lado Estable (80%):** Campaña CBO de Ventas (Públicos probados, creativos ganadores).
- **Lado Experimental (20%):** Campaña de Prueba (Testing de nuevos intereses y creativos de riesgo).`;
                break;

            // 7. ANDRÓMEDA 2025 (Automatización y Escala)
            case 'andromeda':
                ranking_info = { ranking: 7, pep: '78%', enfoque: 'Testing Rápido y Escalado Científico.', uso_ideal: 'E-commerce con alto volumen que necesita identificar ganadores antes de grandes inversiones.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: ANDRÓMEDA 2025 (Automatización y Escala).
- **Fase 1: Microexperimentación (ABO):** Testing rápido de hooks y formatos.
- **Fase 2: Consolidación (CBO):** Mover ganadores a Campaña CBO única.
- **Fase 3: Expansión:** LAL 1-10% de las mejores audiencias.`;
                break;

            // 8. SNIPER (Cierre WhatsApp)
            case 'sniper':
                ranking_info = { ranking: 8, pep: '75%', enfoque: 'Máximo Cierre en BOFU.', uso_ideal: 'Servicios profesionales, B2B, o productos de ticket medio-alto que requieren un closer humano.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: SNIPER (Cierre Directo a WhatsApp).
- **G1:** Retargeting de 4 audiencias calientes (Visitantes de Landing, Carrito, Chat Iniciado, LAL 1%).
- **G2:** Alto Impacto (Testimonio/Caso de estudio muy específico).
- **Objetivo principal:** Mensajes a WhatsApp.`;
                break;

            // 9. HAMMER (Embudo 360°)
            case 'hammer':
                ranking_info = { ranking: 9, pep: '70%', enfoque: 'Persuasión 360° y Upsells.', uso_ideal: 'Negocios que venden un solo producto y necesitan pasar por todas las fases de conciencia.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: HAMMER (Embudo de Persuasión 360°).
- **G1 (Top Funnel):** Concienciación (Vídeo views, alcance) con mensaje de Dolor.
- **G2 (Mid Funnel):** Consideración (Tráfico, View Content) con mensaje de Solución.
- **G3 (Bottom Funnel):** Conversión (Compras/Leads) con Prueba Social y Urgencia.`;
                break;

            // 10. TRIPLE ATAQUE
            case 'triple_ataque':
                ranking_info = { ranking: 10, pep: '68%', enfoque: 'Secuencia Psicológica.', uso_ideal: 'Productos de ticket bajo a medio con dolor claro. Ideal para promociones y descuentos.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: TRIPLE ATAQUE DE CIERRE.
- **Ataque 1 (Dolor):** Mensaje enfocado en el problema principal.
- **Ataque 2 (Solución):** Mensaje enfocado en el producto como salvación.
- **Ataque 3 (Oferta Explosiva):** Mensaje con la mejor oferta y escasez, dirigido a retargeting caliente.`;
                break;

            // 11. CLOSER MACHINE (WhatsApp con IA)
            case 'closer_machine':
                ranking_info = { ranking: 11, pep: '65%', enfoque: 'WhatsApp con IA.', uso_ideal: 'Negocios que dependen del chat con chatbots/IA para calificar leads y re-enganchar inactivos.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: CLOSER MACHINE (WhatsApp con IA).
- **G1:** Generación de Chats (Objetivo MESSAGES) con oferta de lead magnet.
- **G2:** Validación por IA (Retargeting a quienes no responden o están inactivos).
- **G3:** Cierre Manual/Closer (Remarketing a quienes interactuaron con el bot).`;
                break;

            // 12. POWER FUNNEL
            case 'power_funnel':
                ranking_info = { ranking: 12, pep: '60%', enfoque: 'Nutrición + Presión.', uso_ideal: 'Infoproductos o servicios con un ciclo de venta más largo, donde se requiere educar al prospecto (Lead Magnet).' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: POWER FUNNEL.
- **G1:** Captación de Leads (Objetivo Lead Generation/Messages) con un Lead Magnet de alto valor.
- **G2:** Nutrición (Objetivo Video Views/Tráfico) a la lista de leads para educarlos.
- **G3:** Conversión Final (Objetivo Conversions/Purchase) con la oferta de pago.`;
                break;

            // 13. HÉRCULES (Microsegmentación ABO)
            case 'hercules':
                ranking_info = { ranking: 13, pep: '55%', enfoque: 'Microsegmentación ABO.', uso_ideal: 'Estrategas que prefieren control total sobre el presupuesto de cada Ad Set y no confían al 100% en CBO.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: HÉRCULES (Microsegmentación ABO).
- **Campaña de Prospección (ABO):** 6 a 8 Ad Sets con intereses muy específicos y detallados.
- **Campaña de Recalentamiento:** Retargeting por nivel de interacción.
- **Objetivo:** Optimizar el rendimiento a nivel de Ad Set antes de CBO.`;
                break;

            // 14. LÁSER 2025 (Máxima Precisión)
            case 'laser':
                ranking_info = { ranking: 14, pep: '50%', enfoque: 'Ultra-Hipersegmentación por Capas.', uso_ideal: 'Nichos muy específicos o presupuestos muy bajos, requiriendo máxima eficiencia en público reducido.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: LÁSER 2025 (Máxima Precisión).
- **Capa 1 (Core Específico):** Intereses que definen al comprador ideal.
- **Capa 2 (Lookalikes):** Uso exclusivo de LAL 1% de Compradores.
- **Capa 3 (Exclusión):** Exclusión estricta de compradores recientes y audiencias no deseadas.`;
                break;

            // 15. SATURACIÓN INTELIGENTE 9x9
            case 'saturacion':
                ranking_info = { ranking: 15, pep: '45%', enfoque: 'Omnipresencia.', uso_ideal: 'Grandes marcas con presupuestos superiores a $10M COP buscando dominación del mercado y frecuencia máxima de mensaje.' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: SATURACIÓN INTELIGENTE 9x9.
- **3 CAMP de Prospección:** Diferentes objetivos (Vistas, Tráfico, Conversiones).
- **3 CAMP de Recalentamiento:** Cubriendo diferentes ventanas (7d, 30d, 90d).
- **3 CAMP de Cierre:** Ofertas y urgencia final.`;
                break;
            
            default:
                ranking_info = { ranking: 'N/A', pep: 'N/A', enfoque: 'Estructura básica de prueba.', uso_ideal: 'N/A' };
                estructura_base = `### ESTRUCTURA DE CAMPAÑA: BÁSICA. Un solo Ad Set de Prospección Amplia.`;
        } 
        
        // --- PROMPT FINAL CON EXIGENCIA DE SALIDA EN FORMATO JSON ---
        const prompt = `
            Eres un estratega de publicidad digital experto en persuasión y las 15 metodologías de Iajanads.
            Tu misión es crear un plan de ataque para el negocio: "${negocio}" (que quiere vender a "${publico}"), utilizando un presupuesto de ${presupuestoTotal} COP, siguiendo la metodología seleccionada (${metodologia_elegida}).

            DEBES DEVOLVER TU RESPUESTA EN UN ÚNICO OBJETO JSON, sin preámbulos, que contenga dos campos principales: 'plan_markdown' y 'creativos_json'.
            
            ### Requerimientos para los Creativos:
            Genera 3 creativos para las fases principales (Frío, Tibio, Caliente), utilizando gatillos mentales de Escasez, Prueba Social y Autoridad, y atacando los dolores del público.

            ### Estructura de Salida JSON (Estricta):
            
            {
              "plan_markdown": "## 🌟 RECOMENDACIÓN ESTRATÉGICA OPTIMA:...\n\n## 🚀 PLAN DE ATAQUE DETALLADO:...",
              "creativos_json": [
                {
                  "nombre_anuncio": "Ataque al Dolor (FRÍO)",
                  "copy_principal": "Texto largo (3-4 párrafos) con gancho fuerte que aborda el principal dolor del buyer y presenta la solución. Usa gatillos de Autoridad y Prueba.",
                  "titulo_headline": "Título corto y agresivo (Ej: ¡Ultimas 24 Horas de Descuento!)",
                  "descripcion_ad": "Texto de prueba social/garantía (Ej: Garantía de Hotmart o 500+ alumnos ya inscritos).",
                  "llamado_a_accion": "MAS_INFORMACION"
                },
                {
                  "nombre_anuncio": "Prueba Social (TIBIO)",
                  "copy_principal": "Testimonio o caso de estudio corto que demuestra el retorno de inversión del curso. Usa el gatillo de Prueba Social.",
                  "titulo_headline": "Beneficio Claro y Tangible (Ej: Gana X COP con Sublimación)",
                  "descripcion_ad": "Menciona el valor del curso y el descuento aplicado.",
                  "llamado_a_accion": "COMPRAR_AHORA"
                },
                {
                  "nombre_anuncio": "Urgencia Final (CALIENTE)",
                  "copy_principal": "Texto que apela a la escasez extrema y a la pérdida si no actúa ahora (Sesgo de Aversión a la Pérdida).",
                  "titulo_headline": "CIERRE DE MATRÍCULAS [DÍA]",
                  "descripcion_ad": "Recuerda el bono especial que está a punto de expirar.",
                  "llamado_a_accion": "COMPRAR_AHORA"
                }
              ]
            }

            ---
            
            ## Información Base para el Plan (para incluir en plan_markdown):
            * **Estructura Ideal Sugerida:** ${recomendacion.nombre} (Razón: ${recomendacion.justificacion})
            * **Metodología Seleccionada:** ${metodologia_elegida.toUpperCase()}
            * **Resumen de la Estructura Seleccionada:** ${estructura_base}
            
            Genera el contenido del 'plan_markdown' con las secciones habituales (Audiencias Clave, Creativos Ideales (visuales), Presupuesto, KPIs).
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const rawText = response.text.trim();
        let planData;

        try {
            const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/);
            const jsonString = jsonMatch ? jsonMatch[1] : rawText;
            planData = JSON.parse(jsonString);
        } catch (e) {
            console.error("Error al parsear el JSON de Gemini:", e);
            return {
                statusCode: 500,
                body: JSON.stringify({ error: "La IA no devolvió un JSON estructurado válido.", raw_output: rawText }),
            };
        }


        return {
            statusCode: 200,
            body: JSON.stringify(planData),
        };

    } catch (error) {
        console.error("Error al generar plan con Gemini:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error al contactar a la IA: " + error.message }),
        };
    }
};