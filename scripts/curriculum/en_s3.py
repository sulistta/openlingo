"""Section 3 (B1 — Work, Health & Future) of OpenLingo's English course (Units 7-9)."""

from __future__ import annotations

from scripts.curriculum.schema_builder import (
    ex_dl,
    ex_fb,
    ex_ls,
    ex_lt,
    ex_mc,
    ex_mp,
    ex_sp,
    ex_tt,
    ex_wb,
    guidebook,
    lesson,
    phrase,
    story,
    story_dlg,
    story_match,
    story_nar,
    story_q,
    tip,
    unit,
    vocab,
)

SECTION_NUM = 3
SECTION_TITLE_PT = "Seção 3: Trabalho, Saúde & Futuro"
SECTION_TITLE_EN = "Section 3: Work, Health & Future"
CEFR_LEVEL = "B1"

# ---------------------------------------------------------------------------
# Unit 7: Work, Meetings & Technology
# ---------------------------------------------------------------------------

_u7_guidebook = guidebook(
    overview_pt=(
        "No ambiente de trabalho em inglês (nível B1), clareza e cordialidade caminham juntas. "
        "Nesta unidade, você aprende a negociar prazos por e-mail, conduzir chamadas de vídeo, "
        "destacar pontos fortes em entrevistas e relatar problemas técnicos com precisão."
    ),
    overview_en=(
        "In a B1 English workplace, clarity and politeness go hand in hand. "
        "In this unit, you will learn to negotiate deadlines by email, run video calls, "
        "highlight career strengths in interviews, and troubleshoot technical issues clearly."
    ),
    tips=[
        tip(
            title_pt="Pedidos educados: 'Could you...' vs 'Would you mind...'",
            title_en="Polite requests: 'Could you...' vs 'Would you mind...'",
            body_pt=(
                "Use 'Could you please + verbo' para pedidos diretos e educados ('Could you send the file?'). "
                "Para soar ainda mais diplomático, use 'Would you mind + verbo(-ing)' ('Would you mind sharing your screen?')."
            ),
            body_en=(
                "Use 'Could you please + base verb' for polite direct requests ('Could you send the file?'). "
                "To sound extra diplomatic, use 'Would you mind + verb(-ing)' ('Would you mind sharing your screen?')."
            ),
        ),
        tip(
            title_pt="Preposições de prazo: 'by' vs 'until'",
            title_en="Deadline prepositions: 'by' vs 'until'",
            body_pt=(
                "Use 'by' para o limite máximo de entrega ('Send the report by Friday' = até sexta, no máximo). "
                "Use 'until' para algo contínuo até certo ponto ('I am in meetings until 4 p.m.')."
            ),
            body_en=(
                "Use 'by' for a completion deadline ('Send the report by Friday' = no later than Friday). "
                "Use 'until' for an ongoing state up to a point ('I am in meetings until 4 p.m.')."
            ),
        ),
        tip(
            title_pt="Relatando falhas técnicas sem travar",
            title_en="Reporting tech issues concisely",
            body_pt=(
                "Combine o item + comportamento atual: 'My screen is frozen', 'The app keeps crashing' "
                "ou 'The file won't open'. Isso ajuda o suporte a agir rápido."
            ),
            body_en=(
                "Pair the device or app with its behavior: 'My screen is frozen', 'The app keeps crashing', "
                "or 'The file won't open'. This helps tech support act quickly."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Could you please send the report by Friday?",
            phonetic="/kʊd juː pliːz send ðə rɪˈpɔːrt baɪ ˈfraɪdeɪ/",
            translation_pt="Você poderia, por favor, enviar o relatório até sexta-feira?",
            translation_en="Could you please send the report by Friday?",
        ),
        phrase(
            target="Sorry, you're on mute. Could you unmute yourself?",
            phonetic="/ˈsɑːri jʊr ɑːn mjuːt kʊd juː ʌnˈmjuːt jərˈself/",
            translation_pt="Desculpe, você está no mudo. Poderia ativar o microfone?",
            translation_en="Sorry, you're on mute. Could you unmute yourself?",
        ),
        phrase(
            target="Let me share my screen so we can review the slides.",
            phonetic="/let miː ʃer maɪ skriːn soʊ wiː kæn rɪˈvjuː ðə slaɪdz/",
            translation_pt="Deixe-me compartilhar minha tela para revisarmos os slides.",
            translation_en="Let me share my screen so we can review the slides.",
        ),
        phrase(
            target="Could we reschedule the meeting to Thursday afternoon?",
            phonetic="/kʊd wiː ˌriːˈskedʒuːl ðə ˈmiːtɪŋ tuː ˈθɜːrzdeɪ ˌæftərˈnuːn/",
            translation_pt="Poderíamos remarcar a reunião para quinta à tarde?",
            translation_en="Could we reschedule the meeting to Thursday afternoon?",
        ),
        phrase(
            target="My biggest strength is solving problems under pressure.",
            phonetic="/maɪ ˈbɪɡɪst streŋθ ɪz ˈsɑːlvɪŋ ˈprɑːbləmz ˈʌndər ˈpreʃər/",
            translation_pt="Meu maior ponto forte é resolver problemas sob pressão.",
            translation_en="My biggest strength is solving problems under pressure.",
        ),
        phrase(
            target="I tried restarting the laptop, but the screen is still frozen.",
            phonetic="/aɪ traɪd ˌriːˈstɑːrtɪŋ ðə ˈlæptɑːp bʌt ðə skriːn ɪz stɪl ˈfroʊzən/",
            translation_pt="Tentei reiniciar o notebook, mas a tela continua travada.",
            translation_en="I tried restarting the laptop, but the screen is still frozen.",
        ),
    ],
)

_u7_l1 = lesson(
    lid="en_u7_l1",
    title_pt="E-mails & Prazos",
    title_en="Emails & Deadlines",
    icon="pencil",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="deadline",
            translation="prazo final",
            phonetic="/ˈdedlaɪn/",
            example_sentence="We need to meet the Friday deadline.",
            example_translation="Precisamos cumprir o prazo final de sexta-feira.",
        ),
        vocab(
            word="attach",
            translation="anexar",
            phonetic="/əˈtætʃ/",
            example_sentence="Please attach the budget to your email.",
            example_translation="Por favor, anexe o orçamento ao seu e-mail.",
        ),
        vocab(
            word="reply",
            translation="responder",
            phonetic="/rɪˈplaɪ/",
            example_sentence="I will reply to the client before noon.",
            example_translation="Eu responderei ao cliente antes do meio-dia.",
        ),
        vocab(
            word="confirm",
            translation="confirmar",
            phonetic="/kənˈfɜːrm/",
            example_sentence="Could you confirm the delivery date?",
            example_translation="Você poderia confirmar a data de entrega?",
        ),
        vocab(
            word="postpone",
            translation="adiar",
            phonetic="/poʊstˈpoʊn/",
            example_sentence="We had to postpone the launch by two days.",
            example_translation="Tivemos que adiar o lançamento em dois dias.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en7_1_1",
            prompt_pt="Qual palavra significa 'prazo final' em um projeto de trabalho?",
            prompt_en="Which word means the final date by which work must be finished?",
            source_text="We cannot miss tomorrow's ___.",
            options=[
                ("deadline", "clock"),
                ("agenda", "book"),
                ("password", "id_card"),
                ("salary", "trophy"),
            ],
            correct_answer="deadline",
            audio_text="We cannot miss tomorrow's deadline.",
            explanation_pt="'Deadline' indica a data ou hora limite para entregar uma tarefa.",
            explanation_en="'Deadline' is the latest time or date by which something must be completed.",
        ),
        ex_fb(
            eid="en7_1_2",
            prompt_pt="Escolha a preposição correta para indicar o limite de entrega:",
            prompt_en="Choose the correct preposition to express a deadline:",
            source_text="Please send me the updated slides ___ Thursday at 5 p.m.",
            options=["by", "until", "since", "during"],
            correct_answer="by",
            audio_text="Please send me the updated slides by Thursday at 5 p.m.",
            explanation_pt="Usamos 'by' para prazos finais (até quinta, no máximo).",
            explanation_en="We use 'by' for deadlines (no later than Thursday at 5 p.m.).",
        ),
        ex_wb(
            eid="en7_1_3",
            prompt_pt="Monte em inglês: 'Eu anexei o relatório atualizado.'",
            prompt_en="Build in English: 'I attached the updated report.'",
            source_text="Eu anexei o relatório atualizado.",
            word_bank=["report", "I", "updated", "attached", "the", "replied", "deadline"],
            accepted_answers=["I attached the updated report", "I have attached the updated report"],
            audio_text="I attached the updated report.",
            phonetic="/aɪ əˈtætʃt ðə ʌpˈdeɪtɪd rɪˈpɔːrt/",
        ),
        ex_lt(
            eid="en7_1_4",
            prompt_pt="Ouça o recado profissional e digite exatamente o que ouvir:",
            prompt_en="Listen to the work message and type what you hear:",
            audio_text="Could you confirm the deadline by Friday?",
            accepted_answers=[
                "Could you confirm the deadline by Friday?",
                "Could you confirm the deadline by Friday",
            ],
            phonetic="/kʊd juː kənˈfɜːrm ðə ˈdedlaɪn baɪ ˈfraɪdeɪ/",
            hint_pt="Comece com 'Could you confirm...'",
            hint_en="Start with 'Could you confirm...'",
        ),
        ex_sp(
            eid="en7_1_5",
            prompt_pt="Pratique a pronúncia de uma resposta educada de e-mail:",
            prompt_en="Practice pronouncing a polite email reply:",
            source_text="I will reply as soon as I confirm the dates",
            audio_text="I will reply as soon as I confirm the dates.",
            phonetic="/aɪ wɪl rɪˈplaɪ æz suːn æz aɪ kənˈfɜːrm ðə deɪts/",
            accepted_answers=[
                "i will reply as soon as i confirm the dates",
                "i'll reply as soon as i confirm the dates",
            ],
        ),
        ex_mp(
            eid="en7_1_6",
            prompt_pt="Relacione os termos de e-mail aos seus significados:",
            prompt_en="Match the email terms to their meanings:",
            pairs=[
                ("deadline", "prazo final"),
                ("attach", "anexar"),
                ("reply", "responder"),
                ("confirm", "confirmar"),
                ("postpone", "adiar"),
            ],
        ),
    ],
)

_u7_l2 = lesson(
    lid="en_u7_l2",
    title_pt="Reuniões Diárias & Chamadas de Vídeo",
    title_en="Daily Standups & Video Calls",
    icon="mic_studio",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="mute",
            translation="silenciar / deixar no mudo",
            phonetic="/mjuːt/",
            example_sentence="Please mute your microphone when you are not speaking.",
            example_translation="Por favor, deixe seu microfone no mudo quando não estiver falando.",
        ),
        vocab(
            word="share screen",
            translation="compartilhar a tela",
            phonetic="/ʃer skriːn/",
            example_sentence="Can I share my screen to show the design?",
            example_translation="Posso compartilhar minha tela para mostrar o design?",
        ),
        vocab(
            word="reschedule",
            translation="remarcar / reagendar",
            phonetic="/ˌriːˈskedʒuːl/",
            example_sentence="Let's reschedule our call for tomorrow morning.",
            example_translation="Vamos remarcar nossa chamada para amanhã de manhã.",
        ),
        vocab(
            word="agenda",
            translation="pauta da reunião",
            phonetic="/əˈdʒendə/",
            example_sentence="Today's agenda includes three quick updates.",
            example_translation="A pauta de hoje inclui três atualizações rápidas.",
        ),
        vocab(
            word="standup",
            translation="reunião rápida diária",
            phonetic="/ˈstændʌp/",
            example_sentence="Our daily standup starts at nine sharp.",
            example_translation="Nossa reunião rápida diária começa às nove em ponto.",
        ),
    ],
    exercises=[
        ex_ls(
            eid="en7_2_1",
            prompt_pt="Ouça a chamada de vídeo e escolha o que foi dito:",
            prompt_en="Listen to the video call and select what was said:",
            audio_text="Sorry, you're on mute. We can't hear you.",
            options=[
                ("Sorry, you're on mute. We can't hear you.", "mic_studio"),
                ("Let's reschedule the standup for Monday.", "clock"),
                ("Please attach the agenda before noon.", "pencil"),
            ],
            correct_answer="Sorry, you're on mute. We can't hear you.",
        ),
        ex_dl(
            eid="en7_2_2",
            prompt_pt="Um colega precisa mostrar um gráfico na chamada. Responda naturalmente:",
            prompt_en="A colleague needs to show a chart on the call. Reply naturally:",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="I have the latest metrics ready. Would you mind if I share my screen?",
            audio_text="I have the latest metrics ready. Would you mind if I share my screen?",
            reply_prefix="You:",
            options=[
                "Not at all, go right ahead! We can see it now.",
                "Yes, I attached the password yesterday.",
                "Sorry, my fever is getting worse.",
            ],
            correct_answer="Not at all, go right ahead! We can see it now.",
            explanation_pt="Responder 'Not at all' a 'Would you mind...' significa 'De jeito nenhum, pode ir em frente!'.",
            explanation_en="Replying 'Not at all' to 'Would you mind...' means 'Of course, go ahead!'.",
        ),
        ex_wb(
            eid="en7_2_3",
            prompt_pt="Monte em inglês: 'Podemos remarcar a reunião para quinta-feira?'",
            prompt_en="Build in English: 'Can we reschedule the meeting for Thursday?'",
            source_text="Podemos remarcar a reunião para quinta-feira?",
            word_bank=["Thursday", "we", "the", "Can", "for", "reschedule", "meeting", "mute", "agenda"],
            accepted_answers=[
                "Can we reschedule the meeting for Thursday",
                "Can we reschedule the meeting for Thursday?",
                "Can we reschedule the meeting to Thursday",
            ],
            audio_text="Can we reschedule the meeting for Thursday?",
        ),
        ex_fb(
            eid="en7_2_4",
            prompt_pt="Complete o pedido formal durante a reunião:",
            prompt_en="Complete the polite request during the meeting:",
            source_text="Would you mind ___ your screen so everyone can read the agenda?",
            options=["sharing", "share", "to share", "shared"],
            correct_answer="sharing",
            audio_text="Would you mind sharing your screen so everyone can read the agenda?",
            explanation_pt="Após 'Would you mind', o verbo vai sempre na forma -ing (gerúndio).",
            explanation_en="After 'Would you mind', always use the -ing form of the verb.",
        ),
        ex_sp(
            eid="en7_2_5",
            prompt_pt="Diga em voz alta durante o daily standup:",
            prompt_en="Speak aloud during the daily standup:",
            source_text="Let me share my screen and review today's agenda",
            audio_text="Let me share my screen and review today's agenda.",
            phonetic="/let miː ʃer maɪ skriːn ænd rɪˈvjuː təˈdeɪz əˈdʒendə/",
            accepted_answers=["let me share my screen and review today's agenda"],
        ),
        ex_tt(
            eid="en7_2_6",
            prompt_pt="Traduza para o inglês: 'Por favor, coloque seu microfone no mudo.'",
            prompt_en="Translate into English: 'Please mute your microphone.'",
            source_text="Por favor, coloque seu microfone no mudo.",
            accepted_answers=[
                "Please mute your microphone",
                "Please mute your microphone.",
                "Please mute your mic",
                "Please put your microphone on mute",
            ],
            hint_pt="Use o verbo 'mute'...",
            hint_en="Use the verb 'mute'...",
        ),
        ex_mp(
            eid="en7_2_7",
            prompt_pt="Combine as expressões de reunião de vídeo:",
            prompt_en="Match the video call phrases:",
            pairs=[
                ("mute", "deixar no mudo"),
                ("share screen", "compartilhar a tela"),
                ("reschedule", "remarcar"),
                ("agenda", "pauta"),
                ("standup", "reunião rápida diária"),
            ],
        ),
    ],
)

_u7_l3 = lesson(
    lid="en_u7_l3",
    title_pt="Entrevistas & Pontos Fortes",
    title_en="Interviews & Career Strengths",
    icon="id_card",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="strength",
            translation="ponto forte",
            phonetic="/streŋθ/",
            example_sentence="Communication is one of my main strengths.",
            example_translation="Comunicação é um dos meus principais pontos fortes.",
        ),
        vocab(
            word="experience",
            translation="experiência",
            phonetic="/ɪkˈspɪriəns/",
            example_sentence="I have five years of experience in product design.",
            example_translation="Tenho cinco anos de experiência em design de produto.",
        ),
        vocab(
            word="reliable",
            translation="confiável / responsável",
            phonetic="/rɪˈlaɪəbəl/",
            example_sentence="My teammates describe me as calm and reliable.",
            example_translation="Meus colegas me descrevem como calmo e confiável.",
        ),
        vocab(
            word="collaborate",
            translation="colaborar",
            phonetic="/kəˈlæbəreɪt/",
            example_sentence="I enjoy collaborating with international teams.",
            example_translation="Eu gosto de colaborar com equipes internacionais.",
        ),
        vocab(
            word="achieve",
            translation="alcançar / conquistar",
            phonetic="/əˈtʃiːv/",
            example_sentence="Our team achieved all quarterly targets early.",
            example_translation="Nossa equipe alcançou todas as metas trimestrais antes do prazo.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en7_3_1",
            prompt_pt="Qual resposta soa mais profissional para falar sobre seus pontos fortes em uma entrevista?",
            prompt_en="Which answer sounds most professional when discussing strengths in an interview?",
            source_text="Interviewer: What would you say is your greatest strength?",
            options=[
                "I'm reliable and I collaborate well across teams.",
                "I'm always late to the daily standup.",
                "I prefer not to talk to anyone at work.",
                "I usually postpone my deadlines.",
            ],
            correct_answer="I'm reliable and I collaborate well across teams.",
            audio_text="I'm reliable and I collaborate well across teams.",
        ),
        ex_fb(
            eid="en7_3_2",
            prompt_pt="Complete a frase de entrevista usando o gerúndio corretamente:",
            prompt_en="Complete the interview sentence using the right verb form:",
            source_text="I am really good at ___ with engineers and designers.",
            options=["collaborating", "collaborate", "to collaborate", "collaborated"],
            correct_answer="collaborating",
            audio_text="I am really good at collaborating with engineers and designers.",
            explanation_pt="Depois de preposições como 'good at', usamos o verbo com -ing.",
            explanation_en="After prepositions such as 'good at', use the -ing verb form.",
        ),
        ex_dl(
            eid="en7_3_3",
            prompt_pt="O entrevistador perguntou sobre uma conquista sua. Escolha a melhor resposta:",
            prompt_en="The interviewer asked about an achievement. Pick the best reply:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="Could you tell me about a goal you achieved in your last role?",
            audio_text="Could you tell me about a goal you achieved in your last role?",
            reply_prefix="You:",
            options=[
                "Sure! I led a small team and we cut delivery delays by thirty percent.",
                "Sorry, my laptop crashed during lunch.",
                "I'll take two tablets after dinner.",
            ],
            correct_answer="Sure! I led a small team and we cut delivery delays by thirty percent.",
        ),
        ex_wb(
            eid="en7_3_4",
            prompt_pt="Monte em inglês: 'Eu tenho quatro anos de experiência em gestão.'",
            prompt_en="Build in English: 'I have four years of experience in management.'",
            source_text="Eu tenho quatro anos de experiência em gestão.",
            word_bank=["experience", "years", "in", "I", "of", "management", "have", "four", "strength", "salary"],
            accepted_answers=["I have four years of experience in management"],
            audio_text="I have four years of experience in management.",
        ),
        ex_sp(
            eid="en7_3_5",
            prompt_pt="Pratique responder sobre seu ponto forte em voz alta:",
            prompt_en="Practice speaking about your key strength:",
            source_text="My main strength is solving complex problems",
            audio_text="My main strength is solving complex problems.",
            phonetic="/maɪ meɪn streŋθ ɪz ˈsɑːlvɪŋ ˈkɑːmpleks ˈprɑːbləmz/",
            accepted_answers=["my main strength is solving complex problems"],
        ),
        ex_tt(
            eid="en7_3_6",
            prompt_pt="Traduza para o inglês: 'Nós alcançamos nossa meta antes do prazo.'",
            prompt_en="Translate into English: 'We achieved our goal before the deadline.'",
            source_text="Nós alcançamos nossa meta antes do prazo.",
            accepted_answers=[
                "We achieved our goal before the deadline",
                "We achieved our goal before the deadline.",
                "We reached our goal before the deadline",
                "We achieved our target before the deadline",
            ],
            hint_pt="Use 'achieved' e 'deadline'...",
            hint_en="Use 'achieved' and 'deadline'...",
        ),
    ],
)

_u7_l4 = lesson(
    lid="en_u7_l4",
    title_pt="Resolvendo Problemas Técnicos",
    title_en="Tech Troubleshooting",
    icon="warning",
    xp_reward=35,
    kind="skill",
    vocab_items=[
        vocab(
            word="crash",
            translation="fechar de repente / travar",
            phonetic="/kræʃ/",
            example_sentence="The video app crashed right before the demo.",
            example_translation="O aplicativo de vídeo fechou de repente bem antes da demonstração.",
        ),
        vocab(
            word="restart",
            translation="reiniciar",
            phonetic="/ˌriːˈstɑːrt/",
            example_sentence="Have you tried restarting your router?",
            example_translation="Você já tentou reiniciar o seu roteador?",
        ),
        vocab(
            word="update",
            translation="atualizar / atualização",
            phonetic="/ʌpˈdeɪt/",
            example_sentence="Installing the latest update fixed the bug.",
            example_translation="Instalar a atualização mais recente corrigiu o erro.",
        ),
        vocab(
            word="password",
            translation="senha",
            phonetic="/ˈpæswɜːrd/",
            example_sentence="I need to reset my account password.",
            example_translation="Preciso redefinir a senha da minha conta.",
        ),
        vocab(
            word="frozen",
            translation="congelada / travada",
            phonetic="/ˈfroʊzən/",
            example_sentence="My screen is frozen and the mouse won't move.",
            example_translation="Minha tela está travada e o mouse não se mexe.",
        ),
    ],
    exercises=[
        ex_ls(
            eid="en7_4_1",
            prompt_pt="Ouça o pedido de suporte de TI e marque a frase correta:",
            prompt_en="Listen to the IT support request and pick the matching sentence:",
            audio_text="My screen is completely frozen, so I'm going to restart.",
            options=[
                ("My screen is completely frozen, so I'm going to restart.", "warning"),
                ("My password expired yesterday afternoon.", "id_card"),
                ("I need to postpone the client interview.", "clock"),
            ],
            correct_answer="My screen is completely frozen, so I'm going to restart.",
        ),
        ex_fb(
            eid="en7_4_2",
            prompt_pt="Complete a pergunta de diagnóstico técnico:",
            prompt_en="Complete the troubleshooting question:",
            source_text="The software keeps crashing. Have you tried ___ your computer?",
            options=["restarting", "restart", "restarted", "to restarted"],
            correct_answer="restarting",
            audio_text="The software keeps crashing. Have you tried restarting your computer?",
            explanation_pt="Para sugerir uma tentativa de solução, usamos 'Have you tried + verbo(-ing)?'.",
            explanation_en="To suggest an experiment or fix, use 'Have you tried + verb(-ing)?'.",
        ),
        ex_wb(
            eid="en7_4_3",
            prompt_pt="Monte em inglês: 'Eu preciso atualizar a minha senha.'",
            prompt_en="Build in English: 'I need to update my password.'",
            source_text="Eu preciso atualizar a minha senha.",
            word_bank=["password", "to", "my", "need", "update", "I", "frozen", "crash"],
            accepted_answers=["I need to update my password", "I need to reset my password"],
            audio_text="I need to update my password.",
        ),
        ex_lt(
            eid="en7_4_4",
            prompt_pt="Ouça e digite exatamente o problema técnico relatado:",
            prompt_en="Listen and type the exact technical issue reported:",
            audio_text="The browser crashed during the update.",
            accepted_answers=[
                "The browser crashed during the update.",
                "The browser crashed during the update",
            ],
            phonetic="/ðə ˈbraʊzər kræʃt ˈdʊrɪŋ ði ʌpˈdeɪt/",
            hint_pt="Comece com 'The browser crashed...'",
            hint_en="Start with 'The browser crashed...'",
        ),
        ex_dl(
            eid="en7_4_5",
            prompt_pt="Um colega está sem internet na reunião. Ajude-o a diagnosticar:",
            prompt_en="A colleague lost Wi-Fi during a meeting. Help troubleshoot:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="My audio keeps cutting out and the slides won't load.",
            audio_text="My audio keeps cutting out and the slides won't load.",
            reply_prefix="You:",
            options=[
                "Try turning off your camera for a minute to save bandwidth.",
                "Congratulations on achieving your yearly goal!",
                "Take one tablet twice a day with water.",
            ],
            correct_answer="Try turning off your camera for a minute to save bandwidth.",
        ),
        ex_mp(
            eid="en7_4_6",
            prompt_pt="Associe os termos técnicos às definições:",
            prompt_en="Match the tech terms with their meanings:",
            pairs=[
                ("crash", "fechar de repente"),
                ("restart", "reiniciar"),
                ("update", "atualizar"),
                ("password", "senha"),
                ("frozen", "travada"),
            ],
        ),
    ],
)

_u7_l5 = lesson(
    lid="en_u7_l5",
    title_pt="Revisão: Comunicação no Trabalho",
    title_en="Workplace Communication Review",
    icon="trophy",
    xp_reward=40,
    kind="review",
    vocab_items=[
        vocab(
            word="follow up",
            translation="dar retorno / acompanhar",
            phonetic="/ˈfɑːloʊ ʌp/",
            example_sentence="I will follow up with the vendor tomorrow morning.",
            example_translation="Vou dar retorno ao fornecedor amanhã de manhã.",
        ),
        vocab(
            word="in charge of",
            translation="responsável por",
            phonetic="/ɪn tʃɑːrdʒ əv/",
            example_sentence="Maya is in charge of the onboarding project.",
            example_translation="Maya é responsável pelo projeto de integração.",
        ),
        vocab(
            word="on schedule",
            translation="dentro do cronograma",
            phonetic="/ɑːn ˈskedʒuːl/",
            example_sentence="Despite the bug, we are still on schedule.",
            example_translation="Apesar do erro, ainda estamos dentro do cronograma.",
        ),
        vocab(
            word="briefly",
            translation="brevemente / em resumo",
            phonetic="/ˈbriːfli/",
            example_sentence="Let me briefly explain the new schedule.",
            example_translation="Deixe-me explicar brevemente o novo cronograma.",
        ),
        vocab(
            word="summarize",
            translation="resumir",
            phonetic="/ˈsʌməraɪz/",
            example_sentence="I will summarize our decisions in an email.",
            example_translation="Vou resumir nossas decisões em um e-mail.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en7_5_1",
            prompt_pt="Encerre a reunião com um colega resumindo os próximos passos:",
            prompt_en="Wrap up a call with a colleague by summarizing next steps:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="Thanks for sharing your screen! Can you follow up with the client before five?",
            audio_text="Thanks for sharing your screen! Can you follow up with the client before five?",
            reply_prefix="You:",
            options=[
                "Yes, I'll send a summary email by 4:30 and confirm the deadline.",
                "Sorry, I don't know where the pharmacy is.",
                "My screen is frozen because I forgot my umbrella.",
            ],
            correct_answer="Yes, I'll send a summary email by 4:30 and confirm the deadline.",
        ),
        ex_fb(
            eid="en7_5_2",
            prompt_pt="Escolha a expressão correta para assumir responsabilidade no trabalho:",
            prompt_en="Pick the right phrase for responsibility at work:",
            source_text="Leo is ___ of coordinating our weekly standups and agendas.",
            options=["in charge", "on mute", "under pressure", "by Friday"],
            correct_answer="in charge",
            audio_text="Leo is in charge of coordinating our weekly standups and agendas.",
        ),
        ex_wb(
            eid="en7_5_3",
            prompt_pt="Monte em inglês: 'Vou resumir os prazos finais por e-mail.'",
            prompt_en="Build in English: 'I will summarize the deadlines by email.'",
            source_text="Vou resumir os prazos finais por e-mail.",
            word_bank=["deadlines", "summarize", "I", "email", "the", "by", "will", "postpone", "mute"],
            accepted_answers=[
                "I will summarize the deadlines by email",
                "I'll summarize the deadlines by email",
            ],
            audio_text="I will summarize the deadlines by email.",
        ),
        ex_ls(
            eid="en7_5_4",
            prompt_pt="Ouça e identifique o status do projeto:",
            prompt_en="Listen and identify the project status:",
            audio_text="After restarting the server, the team is back on schedule.",
            options=[
                "After restarting the server, the team is back on schedule.",
                "The team postponed the interview until next Tuesday.",
                "Everyone forgot to unmute during the standup.",
            ],
            correct_answer="After restarting the server, the team is back on schedule.",
        ),
        ex_lt(
            eid="en7_5_5",
            prompt_pt="Ouça e digite a frase de revisão:",
            prompt_en="Listen and type the review sentence:",
            audio_text="Please attach the agenda and confirm by noon.",
            accepted_answers=[
                "Please attach the agenda and confirm by noon.",
                "Please attach the agenda and confirm by noon",
            ],
        ),
        ex_sp(
            eid="en7_5_6",
            prompt_pt="Pratique falar com clareza em reuniões:",
            prompt_en="Practice speaking clearly in meetings:",
            source_text="Let me briefly summarize our progress on the project",
            audio_text="Let me briefly summarize our progress on the project.",
            phonetic="/let miː ˈbriːfli ˈsʌməraɪz ˈaʊər ˈprɑːɡres ɑːn ðə ˈprɑːdʒekt/",
            accepted_answers=["let me briefly summarize our progress on the project"],
        ),
        ex_tt(
            eid="en7_5_7",
            prompt_pt="Traduza para o inglês: 'Poderíamos remarcar a reunião para sexta-feira?'",
            prompt_en="Translate into English: 'Could we reschedule the meeting to Friday?'",
            source_text="Poderíamos remarcar a reunião para sexta-feira?",
            accepted_answers=[
                "Could we reschedule the meeting to Friday?",
                "Could we reschedule the meeting to Friday",
                "Could we reschedule the meeting for Friday?",
                "Could we reschedule the meeting for Friday",
                "Can we reschedule the meeting to Friday?",
                "Can we reschedule the meeting for Friday?",
            ],
        ),
    ],
)

_u7_story = story(
    sid="en_story_7",
    title_pt="Reunião Cinco Minutos Antes",
    title_en="Meeting Five Minutes Early",
    subtitle_pt="Maya e Leo testam o equipamento antes de uma chamada importante com o cliente.",
    subtitle_en="Maya and Leo test their setup five minutes before a big client call.",
    icon="clock",
    duration_min=4,
    xp_reward=45,
    lines=[
        story_nar(
            sid="ens7_1",
            text="It is 8:55 a.m., five minutes before the client video call. Maya opens her laptop in the quiet meeting room.",
            translation_pt="São 8h55 da manhã, cinco minutos antes da chamada de vídeo com o cliente. Maya abre seu notebook na sala silenciosa.",
            translation_en="It is 8:55 a.m., five minutes before the client video call. Maya opens her laptop in the quiet meeting room.",
            voice_id=0,
        ),
        story_dlg(
            sid="ens7_2",
            speaker="Leo",
            avatar="avatar_leo",
            text="Good morning, Maya! Wait—your lips are moving, but I can't hear anything.",
            translation_pt="Bom dia, Maya! Espere — seus lábios estão se mexendo, mas não consigo ouvir nada.",
            translation_en="Good morning, Maya! Wait—your lips are moving, but I can't hear anything.",
        ),
        story_dlg(
            sid="ens7_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="Oh, I was on mute! Let me unmute and share my screen so we can review the deadline.",
            translation_pt="Ah, eu estava no mudo! Deixe-me ativar o som e compartilhar minha tela para revisarmos o prazo.",
            translation_en="Oh, I was on mute! Let me unmute and share my screen so we can review the deadline.",
        ),
        story_q(
            sid="ens7_q1",
            question_pt="Por que Leo não conseguia ouvir Maya no início da ligação?",
            question_en="Why couldn't Leo hear Maya at the beginning of the call?",
            options=[
                "Maya estava com o microfone no mudo",
                "O cliente já havia encerrado a reunião",
                "O notebook de Maya estava sem bateria",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="ens7_4",
            speaker="Leo",
            avatar="avatar_leo",
            text="I see the agenda now—hold on! My browser just froze and the presentation crashed!",
            translation_pt="Estou vendo a pauta agora — espera! Meu navegador acabou de travar e a apresentação fechou!",
            translation_en="I see the agenda now—hold on! My browser just froze and the presentation crashed!",
        ),
        story_dlg(
            sid="ens7_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="Don't panic. Restart your browser while I attach the backup file. Did you confirm the new schedule with the client?",
            translation_pt="Sem pânico. Reinicie seu navegador enquanto eu anexo o arquivo reserva. Você confirmou o novo cronograma com o cliente?",
            translation_en="Don't panic. Restart your browser while I attach the backup file. Did you confirm the new schedule with the client?",
        ),
        story_dlg(
            sid="ens7_6",
            speaker="Leo",
            avatar="avatar_leo",
            text="Yes, I replied to their email yesterday, and they agreed to move the deadline to Friday afternoon. I'm back!",
            translation_pt="Sim, respondi ao e-mail deles ontem, e eles concordaram em passar o prazo para sexta à tarde. Voltei!",
            translation_en="Yes, I replied to their email yesterday, and they agreed to move the deadline to Friday afternoon. I'm back!",
        ),
        story_q(
            sid="ens7_q2",
            question_pt="O que Maya fez enquanto Leo reiniciava o navegador?",
            question_en="What did Maya do while Leo restarted his browser?",
            options=[
                "Pediu para remarcar a reunião para outra semana",
                "Anexou o arquivo reserva da apresentação",
                "Desligou a chamada de vídeo",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens7_7",
            speaker="Maya",
            avatar="avatar_maya",
            text="Right on schedule—two minutes to spare! Let's take a breath and run a great meeting.",
            translation_pt="Bem no cronograma — ainda sobraram dois minutos! Vamos respirar fundo e fazer uma ótima reunião.",
            translation_en="Right on schedule—two minutes to spare! Let's take a breath and run a great meeting.",
        ),
        story_match(
            sid="ens7_match",
            pairs=[
                ("on mute", "no mudo"),
                ("share my screen", "compartilhar minha tela"),
                ("deadline", "prazo final"),
                ("restart", "reiniciar"),
            ],
        ),
    ],
)

u7 = unit(
    uid="en_u7",
    number=7,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Trabalho, Reuniões & Tecnologia",
    title_en="Work, Meetings & Technology",
    subtitle_pt="Escreva e-mails profissionais, conduza chamadas de vídeo, fale sobre carreira e resolva falhas técnicas.",
    subtitle_en="Write professional emails, lead video calls, discuss career strengths, and troubleshoot tech issues.",
    theme_color="#0F766E",
    chest_id="en_u7_chest",
    guidebook=_u7_guidebook,
    lessons=[_u7_l1, _u7_l2, _u7_l3, _u7_l4, _u7_l5],
    story=_u7_story,
)

# ---------------------------------------------------------------------------
# Unit 8: Health, Wellness & Pharmacy
# ---------------------------------------------------------------------------

_u8_guidebook = guidebook(
    overview_pt=(
        "Saber falar sobre saúde traz segurança em viagens e no cotidiano. Nesta unidade B1, "
        "você aprende a explicar sintomas ao médico ou farmacêutico, entender receitas e dosagens, "
        "falar sobre sono e hábitos saudáveis e dar conselhos usando 'should' e 'had better'."
    ),
    overview_en=(
        "Knowing how to talk about health builds real confidence when traveling or living abroad. "
        "In this B1 unit, you will describe symptoms, understand pharmacy prescriptions and dosages, "
        "discuss sleep and healthy habits, and give advice using 'should' and 'had better'."
    ),
    tips=[
        tip(
            title_pt="Descrevendo sintomas: 'have a...' vs 'feel' vs 'hurt'",
            title_en="Describing symptoms: 'have a...' vs 'feel' vs 'hurt'",
            body_pt=(
                "Use 'I have a + sintoma' para dores e febre ('a headache', 'a sore throat', 'a fever'). "
                "Use 'I feel + adjetivo' para sensações ('I feel dizzy', 'I feel nauseous') e 'hurt' para partes do corpo ('My back hurts')."
            ),
            body_en=(
                "Use 'I have a + symptom' for aches and fever ('a headache', 'a sore throat', 'a fever'). "
                "Use 'I feel + adjective' for sensations ('I feel dizzy') and 'hurt' for body parts ('My back hurts')."
            ),
        ),
        tip(
            title_pt="Conselhos: 'should' vs 'had better'",
            title_en="Giving advice: 'should' vs 'had better'",
            body_pt=(
                "'You should rest' expressa uma recomendação amigável e geral. "
                "Já 'You had better (You'd better) see a doctor' traz um tom de alerta ou urgência: se não fizer isso, pode piorar."
            ),
            body_en=(
                "'You should rest' gives friendly general advice. "
                "'You had better (You'd better) see a doctor' adds urgency or warning—something bad could happen otherwise."
            ),
        ),
        tip(
            title_pt="Lendo instruções de dosagem na farmácia",
            title_en="Understanding pharmacy dosage instructions",
            body_pt=(
                "Preste atenção na frequência e na relação com as refeições: "
                "'Take one tablet every eight hours' (a cada oito horas), 'twice a day' (duas vezes ao dia) e 'with food' (com comida)."
            ),
            body_en=(
                "Pay close attention to frequency and meal timing: "
                "'Take one tablet every eight hours', 'twice a day', and 'with food' or 'on an empty stomach'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="I've had a sore throat and a mild fever since yesterday.",
            phonetic="/aɪv hæd ə sɔːr θroʊt ænd ə maɪld ˈfiːvər sɪns ˈjestərdeɪ/",
            translation_pt="Estou com dor de garganta e febre leve desde ontem.",
            translation_en="I've had a sore throat and a mild fever since yesterday.",
        ),
        phrase(
            target="Sometimes I feel dizzy when I stand up too quickly.",
            phonetic="/ˈsʌmtaɪmz aɪ fiːl ˈdɪzi wen aɪ stænd ʌp tuː ˈkwɪkli/",
            translation_pt="Às vezes sinto tontura quando me levanto rápido demais.",
            translation_en="Sometimes I feel dizzy when I stand up too quickly.",
        ),
        phrase(
            target="Could you confirm the dosage for this prescription?",
            phonetic="/kʊd juː kənˈfɜːrm ðə ˈdoʊsɪdʒ fɔːr ðɪs prɪˈskrɪpʃən/",
            translation_pt="Poderia confirmar a dosagem para esta receita médica?",
            translation_en="Could you confirm the dosage for this prescription?",
        ),
        phrase(
            target="Take one tablet twice a day after meals.",
            phonetic="/teɪk wʌn ˈtæblət twaɪs ə deɪ ˈæftər miːlz/",
            translation_pt="Tome um comprimido duas vezes ao dia após as refeições.",
            translation_en="Take one tablet twice a day after meals.",
        ),
        phrase(
            target="Getting seven hours of sleep improves your focus.",
            phonetic="/ˈɡetɪŋ ˈsevən ˈaʊərz əv sliːp ɪmˈpruːvz jʊr ˈfoʊkəs/",
            translation_pt="Dormir sete horas melhora o seu foco.",
            translation_en="Getting seven hours of sleep improves your focus.",
        ),
        phrase(
            target="You'd better drink plenty of water and stay home today.",
            phonetic="/juːd ˈbetər drɪŋk ˈplenti əv ˈwɔːtər ænd steɪ hoʊm təˈdeɪ/",
            translation_pt="É melhor você beber bastante água e ficar em casa hoje.",
            translation_en="You'd better drink plenty of water and stay home today.",
        ),
    ],
)

_u8_l1 = lesson(
    lid="en_u8_l1",
    title_pt="Explicando Sintomas",
    title_en="Explaining Symptoms",
    icon="heart_emblem",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="sore throat",
            translation="dor de garganta",
            phonetic="/sɔːr θroʊt/",
            example_sentence="I have a sore throat and can barely speak.",
            example_translation="Estou com dor de garganta e mal consigo falar.",
        ),
        vocab(
            word="headache",
            translation="dor de cabeça",
            phonetic="/ˈhedeɪk/",
            example_sentence="Working all afternoon gave me a headache.",
            example_translation="Trabalhar a tarde toda me deu dor de cabeça.",
        ),
        vocab(
            word="dizzy",
            translation="tonto(a) / com tontura",
            phonetic="/ˈdɪzi/",
            example_sentence="I feel dizzy if I skip breakfast.",
            example_translation="Fico tonto se pular o café da manhã.",
        ),
        vocab(
            word="fever",
            translation="febre",
            phonetic="/ˈfiːvər/",
            example_sentence="She has a slight fever and needs rest.",
            example_translation="Ela está com uma febre leve e precisa descansar.",
        ),
        vocab(
            word="cough",
            translation="tosse / tossir",
            phonetic="/kɔːf/",
            example_sentence="This dry cough kept me awake all night.",
            example_translation="Essa tosse seca me manteve acordado a noite toda.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en8_1_1",
            prompt_pt="Qual frase descreve corretamente 'dor de garganta' e 'tontura'?",
            prompt_en="Which sentence accurately describes 'sore throat' and feeling 'dizzy'?",
            source_text=None,
            options=[
                ("I have a sore throat and feel dizzy.", "heart_emblem"),
                ("I have a deadline and feel updated.", "clock"),
                ("I have a prescription and feel frozen.", "warning"),
            ],
            correct_answer="I have a sore throat and feel dizzy.",
            audio_text="I have a sore throat and feel dizzy.",
        ),
        ex_fb(
            eid="en8_1_2",
            prompt_pt="Complete o relato dos sintomas no consultório:",
            prompt_en="Complete the symptom description at the clinic:",
            source_text="I have had a terrible ___ since this morning, so bright lights bother me.",
            options=["headache", "dosage", "agenda", "checkup"],
            correct_answer="headache",
            audio_text="I have had a terrible headache since this morning, so bright lights bother me.",
            explanation_pt="'Headache' significa dor de cabeça (usada com 'have a').",
            explanation_en="'Headache' means pain in your head, and takes 'have a'.",
        ),
        ex_wb(
            eid="en8_1_3",
            prompt_pt="Monte em inglês: 'Estou me sentindo tonto desde ontem.'",
            prompt_en="Build in English: 'I have been feeling dizzy since yesterday.'",
            source_text="Estou me sentindo tonto desde ontem.",
            word_bank=["feeling", "yesterday", "I", "dizzy", "been", "since", "have", "cough", "fever"],
            accepted_answers=[
                "I have been feeling dizzy since yesterday",
                "I've been feeling dizzy since yesterday",
            ],
            audio_text="I have been feeling dizzy since yesterday.",
        ),
        ex_ls(
            eid="en8_1_4",
            prompt_pt="Ouça a paciente e identifique os sintomas mencionados:",
            prompt_en="Listen to the patient and identify her symptoms:",
            audio_text="Doctor, I've got a dry cough, a sore throat, and a mild fever.",
            options=[
                "Tosse seca, dor de garganta e febre leve",
                "Dor nas costas, dor de cabeça e cansaço",
                "Apenas alergia e sono atrasado",
            ],
            correct_answer="Tosse seca, dor de garganta e febre leve",
        ),
        ex_sp(
            eid="en8_1_5",
            prompt_pt="Explique seu sintoma em voz alta:",
            prompt_en="Practice explaining your symptom aloud:",
            source_text="I have a headache and a sore throat",
            audio_text="I have a headache and a sore throat.",
            phonetic="/aɪ hæv ə ˈhedeɪk ænd ə sɔːr θroʊt/",
            accepted_answers=["i have a headache and a sore throat", "i've a headache and a sore throat"],
        ),
        ex_mp(
            eid="en8_1_6",
            prompt_pt="Combine cada sintoma em inglês com a tradução:",
            prompt_en="Match each symptom in English with its Portuguese meaning:",
            pairs=[
                ("sore throat", "dor de garganta"),
                ("headache", "dor de cabeça"),
                ("dizzy", "tonto(a)"),
                ("fever", "febre"),
                ("cough", "tosse"),
            ],
        ),
    ],
)

_u8_l2 = lesson(
    lid="en_u8_l2",
    title_pt="Na Farmácia",
    title_en="At the Pharmacy",
    icon="heart_refill",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="prescription",
            translation="receita médica",
            phonetic="/prɪˈskrɪpʃən/",
            example_sentence="You need a doctor's prescription for these antibiotics.",
            example_translation="Você precisa de receita médica para estes antibióticos.",
        ),
        vocab(
            word="dosage",
            translation="dosagem",
            phonetic="/ˈdoʊsɪdʒ/",
            example_sentence="Always check the recommended dosage on the label.",
            example_translation="Sempre verifique a dosagem recomendada no rótulo.",
        ),
        vocab(
            word="painkiller",
            translation="analgésico",
            phonetic="/ˈpeɪnkɪlər/",
            example_sentence="Do you have an over-the-counter painkiller for a headache?",
            example_translation="Você tem algum analgésico sem receita para dor de cabeça?",
        ),
        vocab(
            word="allergy",
            translation="alergia",
            phonetic="/ˈælərdʒi/",
            example_sentence="Please tell the pharmacist if you have any drug allergy.",
            example_translation="Por favor, informe o farmacêutico se tiver alguma alergia a medicamentos.",
        ),
        vocab(
            word="tablet",
            translation="comprimido",
            phonetic="/ˈtæblət/",
            example_sentence="Swallow one tablet with a full glass of water.",
            example_translation="Engula um comprimido com um copo cheio de água.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en8_2_1",
            prompt_pt="Você está no balcão da farmácia retirando seu remédio. Responda ao farmacêutico:",
            prompt_en="You are at the pharmacy counter picking up medicine. Reply to the pharmacist:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="Here is your prescription. Do you have any questions about the dosage?",
            audio_text="Here is your prescription. Do you have any questions about the dosage?",
            reply_prefix="You:",
            options=[
                "Yes, should I take these tablets with food or on an empty stomach?",
                "Yes, please mute your screen before five o'clock.",
                "No, I achieved my monthly goal yesterday.",
            ],
            correct_answer="Yes, should I take these tablets with food or on an empty stomach?",
        ),
        ex_fb(
            eid="en8_2_2",
            prompt_pt="Escolha a palavra correta para o documento assinado pelo médico:",
            prompt_en="Choose the right word for the doctor's medicine order:",
            source_text="The pharmacist checked my ___ before handing me the antibiotic.",
            options=["prescription", "headache", "standup", "nap"],
            correct_answer="prescription",
            audio_text="The pharmacist checked my prescription before handing me the antibiotic.",
            explanation_pt="'Prescription' é a receita médica (não confunda com 'recipe', que é receita culinária!).",
            explanation_en="'Prescription' is a medical order (do not confuse it with 'recipe', which is for cooking).",
        ),
        ex_wb(
            eid="en8_2_3",
            prompt_pt="Monte em inglês: 'Qual é a dosagem recomendada para adultos?'",
            prompt_en="Build in English: 'What is the recommended dosage for adults?'",
            source_text="Qual é a dosagem recomendada para adultos?",
            word_bank=["dosage", "the", "What", "adults", "recommended", "is", "for", "allergy", "tablet"],
            accepted_answers=[
                "What is the recommended dosage for adults",
                "What is the recommended dosage for adults?",
                "What's the recommended dosage for adults?",
            ],
            audio_text="What is the recommended dosage for adults?",
        ),
        ex_lt(
            eid="en8_2_4",
            prompt_pt="Ouça a instrução da farmácia e escreva exatamente o que ouvir:",
            prompt_en="Listen to the pharmacy instruction and type what you hear:",
            audio_text="Take one tablet every eight hours with water.",
            accepted_answers=[
                "Take one tablet every eight hours with water.",
                "Take one tablet every eight hours with water",
                "Take 1 tablet every 8 hours with water",
            ],
            hint_pt="Comece com 'Take one tablet...'",
            hint_en="Start with 'Take one tablet...'",
        ),
        ex_sp(
            eid="en8_2_5",
            prompt_pt="Pratique perguntar sobre alergias na farmácia:",
            prompt_en="Practice asking about medicine safety aloud:",
            source_text="I have a penicillin allergy, is this painkiller safe",
            audio_text="I have a penicillin allergy, is this painkiller safe?",
            phonetic="/aɪ hæv ə ˌpenɪˈsɪlɪn ˈælərdʒi ɪz ðɪs ˈpeɪnkɪlər seɪf/",
            accepted_answers=["i have a penicillin allergy is this painkiller safe"],
        ),
        ex_tt(
            eid="en8_2_6",
            prompt_pt="Traduza para o inglês: 'Preciso de uma receita para este remédio?'",
            prompt_en="Translate into English: 'Do I need a prescription for this medicine?'",
            source_text="Preciso de uma receita para este remédio?",
            accepted_answers=[
                "Do I need a prescription for this medicine?",
                "Do I need a prescription for this medicine",
                "Do I need a prescription for this medication?",
                "Do I need a prescription for this drug?",
            ],
        ),
    ],
)

_u8_l3 = lesson(
    lid="en_u8_l3",
    title_pt="Hábitos Saudáveis & Sono",
    title_en="Healthy Habits & Sleep",
    icon="moon",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="stretch",
            translation="alongar / alongamento",
            phonetic="/stretʃ/",
            example_sentence="I stretch for ten minutes after sitting all day.",
            example_translation="Eu me alongo por dez minutos depois de ficar sentado o dia todo.",
        ),
        vocab(
            word="stressed",
            translation="estressado(a)",
            phonetic="/strest/",
            example_sentence="Deep breathing helps when I feel stressed.",
            example_translation="Respiração profunda ajuda quando me sinto estressado.",
        ),
        vocab(
            word="exhausted",
            translation="exausto(a)",
            phonetic="/ɪɡˈzɔːstɪd/",
            example_sentence="Without proper sleep, you wake up exhausted.",
            example_translation="Sem dormir bem, você acorda exausto.",
        ),
        vocab(
            word="nutritious",
            translation="nutritivo(a)",
            phonetic="/nuːˈtrɪʃəs/",
            example_sentence="A nutritious lunch keeps my energy steady.",
            example_translation="Um almoço nutritivo mantém minha energia estável.",
        ),
        vocab(
            word="nap",
            translation="cochilo / tirar um cochilo",
            phonetic="/næp/",
            example_sentence="A twenty-minute nap can restore your focus.",
            example_translation="Um cochilo de vinte minutos pode restaurar seu foco.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en8_3_1",
            prompt_pt="Qual adjetivo descreve uma refeição rica em vitaminas e energia saudável?",
            prompt_en="Which adjective describes a meal rich in healthy vitamins and energy?",
            source_text=None,
            options=[
                ("nutritious", "apple"),
                ("exhausted", "moon"),
                ("dizzy", "warning"),
                ("frozen", "clock"),
            ],
            correct_answer="nutritious",
            audio_text="A nutritious meal supports your immune system.",
        ),
        ex_ls(
            eid="en8_3_2",
            prompt_pt="Ouça a recomendação sobre sono e escolha a opção equivalente:",
            prompt_en="Listen to the sleep advice and pick the matching statement:",
            audio_text="Avoid screens an hour before bed so you don't feel exhausted tomorrow.",
            options=[
                "Desligar telas uma hora antes de dormir evita acordar exausto.",
                "Tomar café à noite ajuda você a tirar um cochilo melhor.",
                "Você precisa de receita médica para alongar as costas.",
            ],
            correct_answer="Desligar telas uma hora antes de dormir evita acordar exausto.",
        ),
        ex_wb(
            eid="en8_3_3",
            prompt_pt="Monte em inglês: 'Eu me alongo toda manhã antes do trabalho.'",
            prompt_en="Build in English: 'I stretch every morning before work.'",
            source_text="Eu me alongo toda manhã antes do trabalho.",
            word_bank=["morning", "work", "I", "before", "stretch", "every", "nap", "stressed"],
            accepted_answers=["I stretch every morning before work"],
            audio_text="I stretch every morning before work.",
        ),
        ex_fb(
            eid="en8_3_4",
            prompt_pt="Complete a frase sobre controle de estresse:",
            prompt_en="Complete the sentence about managing stress:",
            source_text="Whenever Maya feels ___, she goes for a short walk without her phone.",
            options=["stressed", "nutritious", "dosage", "prescription"],
            correct_answer="stressed",
            audio_text="Whenever Maya feels stressed, she goes for a short walk without her phone.",
        ),
        ex_sp(
            eid="en8_3_5",
            prompt_pt="Pratique falar sobre descanso em voz alta:",
            prompt_en="Practice speaking about rest aloud:",
            source_text="A short afternoon nap helps when I feel exhausted",
            audio_text="A short afternoon nap helps when I feel exhausted.",
            phonetic="/ə ʃɔːrt ˌæftərˈnuːn næp helps wen aɪ fiːl ɪɡˈzɔːstɪd/",
            accepted_answers=["a short afternoon nap helps when i feel exhausted"],
        ),
        ex_mp(
            eid="en8_3_6",
            prompt_pt="Relacione as palavras de bem-estar aos seus significados:",
            prompt_en="Match the wellness words to their meanings:",
            pairs=[
                ("stretch", "alongar"),
                ("stressed", "estressado(a)"),
                ("exhausted", "exausto(a)"),
                ("nutritious", "nutritivo(a)"),
                ("nap", "cochilo"),
            ],
        ),
    ],
)

_u8_l4 = lesson(
    lid="en_u8_l4",
    title_pt="Dando Conselhos",
    title_en="Giving Advice",
    icon="chat",
    xp_reward=35,
    kind="skill",
    vocab_items=[
        vocab(
            word="had better",
            translation="é melhor que / seria bom que (alerta)",
            phonetic="/hæd ˈbetər/",
            example_sentence="You'd better see a doctor if the fever stays high.",
            example_translation="É melhor você ir ao médico se a febre continuar alta.",
        ),
        vocab(
            word="should",
            translation="deveria",
            phonetic="/ʃʊd/",
            example_sentence="You should drink warm tea for your sore throat.",
            example_translation="Você deveria tomar chá morno para sua dor de garganta.",
        ),
        vocab(
            word="avoid",
            translation="evitar",
            phonetic="/əˈvɔɪd/",
            example_sentence="Try to avoid heavy meals late at night.",
            example_translation="Tente evitar refeições pesadas tarde da noite.",
        ),
        vocab(
            word="recover",
            translation="recuperar-se",
            phonetic="/rɪˈkʌvər/",
            example_sentence="With proper rest, you will recover quickly.",
            example_translation="Com o devido descanso, você vai se recuperar rápido.",
        ),
        vocab(
            word="checkup",
            translation="exame de rotina / consulta preventiva",
            phonetic="/ˈtʃekʌp/",
            example_sentence="I schedule a medical checkup once a year.",
            example_translation="Eu marco um exame de rotina uma vez por ano.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en8_4_1",
            prompt_pt="Qual estrutura transmite um conselho mais urgente ou de alerta?",
            prompt_en="Which structure conveys stronger urgency or warning in advice?",
            source_text="Your ankle is swollen; you ___ put ice on it right away!",
            options=["had better", "should maybe", "might like", "could never"],
            correct_answer="had better",
            audio_text="Your ankle is swollen; you had better put ice on it right away!",
            explanation_pt="'Had better' ('d better) indica que algo negativo pode acontecer se o conselho não for seguido.",
            explanation_en="'Had better' ('d better) implies negative consequences if the advice is ignored.",
        ),
        ex_fb(
            eid="en8_4_2",
            prompt_pt="Atenção à forma negativa de 'had better'! Complete corretamente:",
            prompt_en="Watch the negative form of 'had better'! Complete correctly:",
            source_text="You'd ___ skip your antibiotics before finishing the full week.",
            options=["better not", "not better", "don't better", "better shouldn't"],
            correct_answer="better not",
            audio_text="You'd better not skip your antibiotics before finishing the full week.",
            explanation_pt="A negativa é sempre 'had better not' (e nunca 'hadn't better' ou 'better don't').",
            explanation_en="The negative form is always 'had better not' + base verb.",
        ),
        ex_dl(
            eid="en8_4_3",
            prompt_pt="Tom está com febre e ainda quer ir correr no parque. Dê um conselho firme:",
            prompt_en="Tom has a fever and still wants to go jogging. Give firm advice:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="I have a fever and feel dizzy, but I still want to run ten kilometers today.",
            audio_text="I have a fever and feel dizzy, but I still want to run ten kilometers today.",
            reply_prefix="You:",
            options=[
                "You'd better not exercise today! You should rest and recover first.",
                "You should share your screen and check the agenda.",
                "If I lived there, I'd restart my laptop.",
            ],
            correct_answer="You'd better not exercise today! You should rest and recover first.",
        ),
        ex_wb(
            eid="en8_4_4",
            prompt_pt="Monte em inglês: 'Você deveria evitar cafeína antes de dormir.'",
            prompt_en="Build in English: 'You should avoid caffeine before sleeping.'",
            source_text="Você deveria evitar cafeína antes de dormir.",
            word_bank=["caffeine", "should", "sleeping", "avoid", "You", "before", "recover", "better"],
            accepted_answers=[
                "You should avoid caffeine before sleeping",
                "You should avoid caffeine before bed",
            ],
            audio_text="You should avoid caffeine before sleeping.",
        ),
        ex_lt(
            eid="en8_4_5",
            prompt_pt="Ouça o conselho médico e digite exatamente o que ouvir:",
            prompt_en="Listen to the doctor's advice and type what you hear:",
            audio_text="You had better schedule a checkup this week.",
            accepted_answers=[
                "You had better schedule a checkup this week.",
                "You had better schedule a checkup this week",
                "You'd better schedule a checkup this week.",
                "You'd better schedule a checkup this week",
            ],
        ),
        ex_sp(
            eid="en8_4_6",
            prompt_pt="Pratique dar um conselho empático em voz alta:",
            prompt_en="Practice giving caring advice aloud:",
            source_text="You should stay hydrated so you recover faster",
            audio_text="You should stay hydrated so you recover faster.",
            phonetic="/juː ʃʊd steɪ ˈhaɪdreɪtɪd soʊ juː rɪˈkʌvər ˈfæstər/",
            accepted_answers=["you should stay hydrated so you recover faster"],
        ),
        ex_tt(
            eid="en8_4_7",
            prompt_pt="Traduza para o inglês usando 'had better': 'É melhor você descansar hoje.'",
            prompt_en="Translate into English using 'had better': 'You'd better rest today.'",
            source_text="É melhor você descansar hoje.",
            accepted_answers=[
                "You'd better rest today",
                "You'd better rest today.",
                "You had better rest today",
                "You had better rest today.",
                "You'd better get some rest today",
            ],
            hint_pt="Comece com 'You'd better...'",
            hint_en="Start with 'You'd better...'",
        ),
    ],
)

_u8_l5 = lesson(
    lid="en_u8_l5",
    title_pt="Revisão: Saúde & Bem-Estar",
    title_en="Health & Wellness Review",
    icon="medal_gold",
    xp_reward=40,
    kind="review",
    vocab_items=[
        vocab(
            word="appointment",
            translation="consulta agendada / compromisso",
            phonetic="/əˈpɔɪntmənt/",
            example_sentence="I made a doctor's appointment for Tuesday morning.",
            example_translation="Marquei uma consulta médica para terça de manhã.",
        ),
        vocab(
            word="hydrated",
            translation="hidratado(a)",
            phonetic="/ˈhaɪdreɪtɪd/",
            example_sentence="Keep a water bottle nearby to stay hydrated.",
            example_translation="Mantenha uma garrafa de água por perto para ficar hidratado.",
        ),
        vocab(
            word="side effect",
            translation="efeito colateral",
            phonetic="/saɪd ɪˈfekt/",
            example_sentence="Drowsiness is a common side effect of this pill.",
            example_translation="Sonolência é um efeito colateral comum deste comprimido.",
        ),
        vocab(
            word="symptom",
            translation="sintoma",
            phonetic="/ˈsɪmptəm/",
            example_sentence="Write down each symptom before your appointment.",
            example_translation="Anote cada sintoma antes da sua consulta.",
        ),
        vocab(
            word="wellness",
            translation="bem-estar",
            phonetic="/ˈwelnəs/",
            example_sentence="Good sleep and movement are pillars of wellness.",
            example_translation="Bom sono e movimento são pilares do bem-estar.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en8_5_1",
            prompt_pt="No consultório, responda sobre um possível efeito colateral:",
            prompt_en="At the clinic, respond about a possible side effect:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="This allergy medicine can cause drowsiness as a side effect. Are you driving later?",
            audio_text="This allergy medicine can cause drowsiness as a side effect. Are you driving later?",
            reply_prefix="You:",
            options=[
                "Good thing you warned me! I'd better take the train home instead.",
                "Yes, I confirmed the deadline on Tuesday.",
                "My password crashed during the checkup.",
            ],
            correct_answer="Good thing you warned me! I'd better take the train home instead.",
        ),
        ex_fb(
            eid="en8_5_2",
            prompt_pt="Complete a frase revisando vocabulário médico:",
            prompt_en="Complete the sentence reviewing medical vocabulary:",
            source_text="Please arrive ten minutes early for your dental ___ tomorrow.",
            options=["appointment", "dosage", "cough", "nap"],
            correct_answer="appointment",
            audio_text="Please arrive ten minutes early for your dental appointment tomorrow.",
        ),
        ex_wb(
            eid="en8_5_3",
            prompt_pt="Monte em inglês: 'Ela deveria beber água para ficar hidratada.'",
            prompt_en="Build in English: 'She should drink water to stay hydrated.'",
            source_text="Ela deveria beber água para ficar hidratada.",
            word_bank=["water", "stay", "She", "drink", "hydrated", "to", "should", "dizzy", "avoid"],
            accepted_answers=["She should drink water to stay hydrated"],
            audio_text="She should drink water to stay hydrated.",
        ),
        ex_ls(
            eid="en8_5_4",
            prompt_pt="Ouça o diálogo na farmácia e escolha a orientação correta:",
            prompt_en="Listen to the pharmacy guidance and select the matching advice:",
            audio_text="If your sore throat doesn't improve in three days, you'd better book an appointment.",
            options=[
                "Se a dor de garganta não melhorar em três dias, é melhor marcar uma consulta.",
                "Você deve tomar dois comprimidos sem receita antes de dirigir.",
                "Tirar um cochilo longo resolve qualquer alergia na hora.",
            ],
            correct_answer="Se a dor de garganta não melhorar em três dias, é melhor marcar uma consulta.",
        ),
        ex_lt(
            eid="en8_5_5",
            prompt_pt="Ouça e digite a frase completa de revisão:",
            prompt_en="Listen and type the full review sentence:",
            audio_text="Check the dosage and ask about side effects.",
            accepted_answers=[
                "Check the dosage and ask about side effects.",
                "Check the dosage and ask about side effects",
            ],
        ),
        ex_sp(
            eid="en8_5_6",
            prompt_pt="Mostre sua pronúncia revisando hábitos e sintomas:",
            prompt_en="Show your pronunciation reviewing habits and symptoms:",
            source_text="I made an appointment because my headache won't go away",
            audio_text="I made an appointment because my headache won't go away.",
            phonetic="/aɪ meɪd æn əˈpɔɪntmənt bɪˈkɔːz maɪ ˈhedeɪk woʊnt ɡoʊ əˈweɪ/",
            accepted_answers=[
                "i made an appointment because my headache won't go away",
                "i made an appointment because my headache will not go away",
            ],
        ),
        ex_mp(
            eid="en8_5_7",
            prompt_pt="Associe os termos de saúde desta unidade:",
            prompt_en="Match the health terms from this unit:",
            pairs=[
                ("appointment", "consulta agendada"),
                ("hydrated", "hidratado(a)"),
                ("side effect", "efeito colateral"),
                ("prescription", "receita médica"),
                ("had better", "é melhor que"),
            ],
        ),
    ],
)

_u8_story = story(
    sid="en_story_8",
    title_pt="A Receita Trocada",
    title_en="The Mixed-Up Prescription",
    subtitle_pt="Tom busca um remédio na farmácia, mas Claire percebe uma troca antes de ele tomá-lo.",
    subtitle_en="Tom picks up medicine at the pharmacy, but Claire spots a mix-up before he takes it.",
    icon="heart_refill",
    duration_min=4,
    xp_reward=45,
    lines=[
        story_nar(
            sid="ens8_1",
            text="Tom walks out of the corner pharmacy carrying a white paper bag. He looks exhausted and holds his throat.",
            translation_pt="Tom sai da farmácia da esquina carregando um saco de papel branco. Ele parece exausto e segura a garganta.",
            translation_en="Tom walks out of the corner pharmacy carrying a white paper bag. He looks exhausted and holds his throat.",
            voice_id=3,
        ),
        story_dlg(
            sid="ens8_2",
            speaker="Claire",
            avatar="avatar_claire",
            text="Hey, Tom! You look pale—did you finally pick up something for your sore throat?",
            translation_pt="Oi, Tom! Você está pálido — finalmente pegou algo para a sua dor de garganta?",
            translation_en="Hey, Tom! You look pale—did you finally pick up something for your sore throat?",
        ),
        story_dlg(
            sid="ens8_3",
            speaker="Tom",
            avatar="avatar_tom",
            text="Yeah, I've had a headache and felt dizzy since morning. The clerk gave me these tablets and said to take two before bed.",
            translation_pt="Sim, estou com dor de cabeça e tontura desde manhã. O atendente me deu estes comprimidos e disse para tomar dois antes de dormir.",
            translation_en="Yeah, I've had a headache and felt dizzy since morning. The clerk gave me these tablets and said to take two before bed.",
        ),
        story_q(
            sid="ens8_q1",
            question_pt="Quais sintomas Tom estava sentindo desde a manhã?",
            question_en="Which symptoms had Tom been feeling since morning?",
            options=[
                "Dor de garganta, dor de cabeça e tontura",
                "Dor nas costas e alergia na pele",
                "Apenas febre baixa após o almoço",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="ens8_4",
            speaker="Claire",
            avatar="avatar_claire",
            text="Hold on, let me read the prescription label. Tom, this says 'Thomas Miller'—and the dosage says it is for severe allergies!",
            translation_pt="Espera aí, deixa eu ler a etiqueta da receita. Tom, aqui diz 'Thomas Miller' — e a dosagem diz que é para alergias graves!",
            translation_en="Hold on, let me read the prescription label. Tom, this says 'Thomas Miller'—and the dosage says it is for severe allergies!",
        ),
        story_dlg(
            sid="ens8_5",
            speaker="Tom",
            avatar="avatar_tom",
            text="Whoa, seriously? Good thing you checked the label before I took a tablet!",
            translation_pt="Uau, sério? Ainda bem que você conferiu a etiqueta antes de eu tomar um comprimido!",
            translation_en="Whoa, seriously? Good thing you checked the label before I took a tablet!",
        ),
        story_dlg(
            sid="ens8_6",
            speaker="Claire",
            avatar="avatar_claire",
            text="You'd better go right back inside and exchange the prescription before they close. Also, you should eat something nutritious first.",
            translation_pt="É melhor você voltar lá dentro agora mesmo e trocar a receita antes que fechem. Além disso, você deveria comer algo nutritivo antes.",
            translation_en="You'd better go right back inside and exchange the prescription before they close. Also, you should eat something nutritious first.",
        ),
        story_q(
            sid="ens8_q2",
            question_pt="Como Claire descobriu que o remédio estava trocado?",
            question_en="How did Claire discover the medicine was mixed up?",
            options=[
                "O farmacêutico correu atrás deles na rua",
                "Ela leu outro nome e outra indicação na etiqueta da receita",
                "A caixa dos comprimidos estava vazia",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens8_7",
            speaker="Tom",
            avatar="avatar_tom",
            text="You saved me! I'll swap this right now, grab warm soup, and get an early night so I recover fast.",
            translation_pt="Você me salvou! Vou trocar isso agora, comprar uma sopa quentinha e dormir cedo para me recuperar rápido.",
            translation_en="You saved me! I'll swap this right now, grab warm soup, and get an early night so I recover fast.",
        ),
        story_match(
            sid="ens8_match",
            pairs=[
                ("sore throat", "dor de garganta"),
                ("dizzy", "tonto(a)"),
                ("prescription", "receita médica"),
                ("dosage", "dosagem"),
            ],
        ),
    ],
)

u8 = unit(
    uid="en_u8",
    number=8,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Saúde, Bem-Estar & Farmácia",
    title_en="Health, Wellness & Pharmacy",
    subtitle_pt="Descreva sintomas, entenda receitas e dosagens na farmácia, cuide do sono e dê bons conselhos.",
    subtitle_en="Explain symptoms, navigate pharmacy dosages, build healthy sleep habits, and give natural advice.",
    theme_color="#E11D48",
    chest_id="en_u8_chest",
    guidebook=_u8_guidebook,
    lessons=[_u8_l1, _u8_l2, _u8_l3, _u8_l4, _u8_l5],
    story=_u8_story,
)

# ---------------------------------------------------------------------------
# Unit 9: Future Plans, Goals & Conditionals
# ---------------------------------------------------------------------------

_u9_guidebook = guidebook(
    overview_pt=(
        "No nível B1, falar sobre o futuro exige mais do que decorar um tempo verbal. "
        "Nesta unidade, você contrasta planos definidos ('going to') e decisões espontâneas ('will'), "
        "domina a 1ª e a 2ª condicional para falar de cenários reais e hipotéticos e usa modais de "
        "possibilidade e dedução ('might', 'could', 'must be')."
    ),
    overview_en=(
        "At B1 level, talking about the future requires more than a single tense. "
        "In this unit, you will contrast settled plans ('going to') with spontaneous decisions ('will'), "
        "master 1st and 2nd conditionals for real and imaginary situations, and express possibility and "
        "deduction with 'might', 'could', and 'must be'."
    ),
    tips=[
        tip(
            title_pt="'Will' vs 'Going to'",
            title_en="'Will' vs 'Going to'",
            body_pt=(
                "Use 'going to' para intenções e planos já pensados antes da conversa ('I'm going to move to Lisbon next month'). "
                "Use 'will' para decisões tomadas na hora, ofertas e promessas ('Your bag looks heavy—I'll carry it')."
            ),
            body_en=(
                "Use 'going to' for plans and intentions decided before speaking ('I'm going to move to Lisbon next month'). "
                "Use 'will' for on-the-spot decisions, offers, and promises ('Your bag looks heavy—I'll carry it')."
            ),
        ),
        tip(
            title_pt="1ª Condicional (real) vs 2ª Condicional (imaginária)",
            title_en="1st Conditional (likely) vs 2nd Conditional (hypothetical)",
            body_pt=(
                "1ª Condicional (cenário real/provável): If + presente simples, will + verbo ('If it rains, I'll take the bus'). "
                "2ª Condicional (hipótese imaginária no presente/futuro): If + passado simples, would + verbo ('If I lived there, I'd walk to work')."
            ),
            body_en=(
                "1st Conditional (real/likely): If + present simple, will + base verb ('If it rains, I'll take the bus'). "
                "2nd Conditional (imaginary/unlikely): If + past simple, would + base verb ('If I lived there, I'd walk to work')."
            ),
        ),
        tip(
            title_pt="Modais de possibilidade e dedução: 'might', 'could', 'must be'",
            title_en="Modals of possibility and deduction: 'might', 'could', 'must be'",
            body_pt=(
                "'Might' e 'could' mostram dúvida ou possibilidade ('The flight might be delayed'). "
                "Já 'must be' expressa quase certeza baseada em evidências ('She studied all year; she must be confident!')."
            ),
            body_en=(
                "'Might' and 'could' express uncertainty or possibility ('The flight might be delayed'). "
                "'Must be' expresses strong logical certainty based on clues ('She studied all year; she must be confident!')."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="I'm going to apply for a remote job next month.",
            phonetic="/aɪm ˈɡoʊɪŋ tuː əˈplaɪ fɔːr ə rɪˈmoʊt dʒɑːb nekst mʌnθ/",
            translation_pt="Eu vou me candidatar a uma vaga remota no mês que vem.",
            translation_en="I'm going to apply for a remote job next month.",
        ),
        phrase(
            target="Don't worry about the boxes; I'll help you carry them.",
            phonetic="/doʊnt ˈwɜːri əˈbaʊt ðə ˈbɑːksɪz aɪl help juː ˈkæri ðəm/",
            translation_pt="Não se preocupe com as caixas; eu te ajudo a carregá-las.",
            translation_en="Don't worry about the boxes; I'll help you carry them.",
        ),
        phrase(
            target="If it rains tomorrow, I'll work from home.",
            phonetic="/ɪf ɪt reɪnz təˈmɑːroʊ aɪl wɜːrk frʌm hoʊm/",
            translation_pt="Se chover amanhã, eu vou trabalhar de casa.",
            translation_en="If it rains tomorrow, I'll work from home.",
        ),
        phrase(
            target="If I lived near the ocean, I'd swim every morning.",
            phonetic="/ɪf aɪ lɪvd nɪr ði ˈoʊʃən aɪd swɪm ˈevri ˈmɔːrnɪŋ/",
            translation_pt="Se eu morasse perto do mar, nadaria todas as manhãs.",
            translation_en="If I lived near the ocean, I'd swim every morning.",
        ),
        phrase(
            target="The train might be delayed because of the heavy fog.",
            phonetic="/ðə treɪn maɪt biː dɪˈleɪd bɪˈkɔːz əv ðə ˈhevi fɑːɡ/",
            translation_pt="O trem pode atrasar por causa da neblina intensa.",
            translation_en="The train might be delayed because of the heavy fog.",
        ),
        phrase(
            target="You've been packing all day—you must be exhausted!",
            phonetic="/juːv biːn ˈpækɪŋ ɔːl deɪ juː mʌst biː ɪɡˈzɔːstɪd/",
            translation_pt="Você está fazendo as malas o dia inteiro — deve estar exausto!",
            translation_en="You've been packing all day—you must be exhausted!",
        ),
    ],
)

_u9_l1 = lesson(
    lid="en_u9_l1",
    title_pt="Will vs Going to",
    title_en="Will vs Going to",
    icon="compass",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="intend",
            translation="pretender / ter a intenção de",
            phonetic="/ɪnˈtend/",
            example_sentence="I intend to finish this certificate by December.",
            example_translation="Pretendo concluir este certificado até dezembro.",
        ),
        vocab(
            word="promise",
            translation="prometer / promessa",
            phonetic="/ˈprɑːmɪs/",
            example_sentence="I promise I will call you as soon as I land.",
            example_translation="Prometo que vou te ligar assim que eu pousar.",
        ),
        vocab(
            word="offer",
            translation="oferecer / oferta",
            phonetic="/ˈɔːfər/",
            example_sentence="Wait, I'll help you carry that suitcase.",
            example_translation="Espere, eu te ajudo a carregar essa mala.",
        ),
        vocab(
            word="schedule",
            translation="programar / agenda",
            phonetic="/ˈskedʒuːl/",
            example_sentence="We are going to schedule our trip for October.",
            example_translation="Nós vamos programar nossa viagem para outubro.",
        ),
        vocab(
            word="goal",
            translation="meta / objetivo",
            phonetic="/ɡoʊl/",
            example_sentence="My main goal is to speak fluent English at work.",
            example_translation="Minha principal meta é falar inglês fluente no trabalho.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en9_1_1",
            prompt_pt="Qual opção mostra uma decisão tomada na hora (espontânea)?",
            prompt_en="Which option shows an on-the-spot spontaneous decision?",
            source_text="Phone rings in the kitchen while Maya's hands are full.",
            options=[
                "Hold on, I'll answer the phone for you!",
                "I'm going to study engineering next year.",
                "We scheduled our move two months ago.",
                "She intends to launch her blog in May.",
            ],
            correct_answer="Hold on, I'll answer the phone for you!",
            audio_text="Hold on, I'll answer the phone for you!",
            explanation_pt="Decisões tomadas no exato instante da fala usam 'will' ('I'll').",
            explanation_en="Decisions made at the exact moment of speaking use 'will' ('I'll').",
        ),
        ex_fb(
            eid="en9_1_2",
            prompt_pt="Um plano já decidido antes da conversa usa qual forma?",
            prompt_en="A plan decided before the conversation uses which form?",
            source_text="I bought my ticket last week! I ___ visit Porto in September.",
            options=["am going to", "will suddenly", "would better", "am went to"],
            correct_answer="am going to",
            audio_text="I bought my ticket last week! I am going to visit Porto in September.",
            explanation_pt="Como a passagem já foi comprada, é um plano prévio: 'am going to'.",
            explanation_en="Since the ticket is already bought, it's a prior plan: 'am going to'.",
        ),
        ex_dl(
            eid="en9_1_3",
            prompt_pt="Um amigo esqueceu o guarda-chuva antes de sair. Ofereça ajuda na hora:",
            prompt_en="A friend forgot their umbrella. Offer help on the spot:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="Oh no, I left my umbrella upstairs and I'm already late!",
            audio_text="Oh no, I left my umbrella upstairs and I'm already late!",
            reply_prefix="You:",
            options=[
                "Don't worry, I'll run up and grab it for you!",
                "I'm going to move to Lisbon last Monday.",
                "Take one tablet every eight hours.",
            ],
            correct_answer="Don't worry, I'll run up and grab it for you!",
        ),
        ex_wb(
            eid="en9_1_4",
            prompt_pt="Monte em inglês (plano definido): 'Nós vamos aprender um novo idioma.'",
            prompt_en="Build in English (settled plan): 'We are going to learn a new language.'",
            source_text="Nós vamos aprender um novo idioma.",
            word_bank=["learn", "going", "We", "new", "to", "are", "a", "language", "will", "goal"],
            accepted_answers=[
                "We are going to learn a new language",
                "We're going to learn a new language",
            ],
            audio_text="We are going to learn a new language.",
        ),
        ex_sp(
            eid="en9_1_5",
            prompt_pt="Pratique expressar uma promessa espontânea:",
            prompt_en="Practice making a spontaneous promise aloud:",
            source_text="I promise I'll send the files tonight",
            audio_text="I promise I'll send the files tonight.",
            phonetic="/aɪ ˈprɑːmɪs aɪl send ðə faɪlz təˈnaɪt/",
            accepted_answers=[
                "i promise i'll send the files tonight",
                "i promise i will send the files tonight",
            ],
        ),
        ex_tt(
            eid="en9_1_6",
            prompt_pt="Traduza para o inglês (plano prévio): 'Minha meta é viajar, então eu vou economizar dinheiro.'",
            prompt_en="Translate into English (plan): 'My goal is to travel, so I am going to save money.'",
            source_text="Minha meta é viajar, então eu vou economizar dinheiro.",
            accepted_answers=[
                "My goal is to travel, so I am going to save money.",
                "My goal is to travel, so I am going to save money",
                "My goal is to travel, so I'm going to save money.",
                "My goal is to travel, so I'm going to save money",
                "My goal is to travel so I am going to save money",
                "My goal is to travel so I'm going to save money",
            ],
        ),
    ],
)

_u9_l2 = lesson(
    lid="en_u9_l2",
    title_pt="Primeira Condicional",
    title_en="First Conditional",
    icon="sun",
    xp_reward=30,
    kind="skill",
    vocab_items=[
        vocab(
            word="if",
            translation="se (condição)",
            phonetic="/ɪf/",
            example_sentence="If we leave early, we won't hit traffic.",
            example_translation="Se sairmos cedo, não pegaremos trânsito.",
        ),
        vocab(
            word="unless",
            translation="a menos que / a não ser que",
            phonetic="/ənˈles/",
            example_sentence="We will eat outside unless it starts raining.",
            example_translation="Vamos comer lá fora, a menos que comece a chover.",
        ),
        vocab(
            word="delay",
            translation="atrasar / atraso",
            phonetic="/dɪˈleɪ/",
            example_sentence="If the storm continues, it will delay our flight.",
            example_translation="Se a tempestade continuar, ela vai atrasar nosso voo.",
        ),
        vocab(
            word="save up",
            translation="juntar dinheiro / economizar",
            phonetic="/seɪv ʌp/",
            example_sentence="If I save up every month, I'll afford the trip.",
            example_translation="Se eu juntar dinheiro todo mês, conseguirei pagar a viagem.",
        ),
        vocab(
            word="succeed",
            translation="ter sucesso / conseguir",
            phonetic="/səkˈsiːd/",
            example_sentence="If you keep practicing, you will succeed.",
            example_translation="Se você continuar praticando, terá sucesso.",
        ),
    ],
    exercises=[
        ex_fb(
            eid="en9_2_1",
            prompt_pt="Atenção à regra da 1ª Condicional! Nunca use 'will' logo após 'if':",
            prompt_en="Remember the 1st Conditional rule! Never use 'will' in the 'if' clause:",
            source_text="If it ___ this afternoon, I'll stay indoors and study.",
            options=["rains", "will rain", "rained", "would rain"],
            correct_answer="rains",
            audio_text="If it rains this afternoon, I'll stay indoors and study.",
            explanation_pt="Na 1ª condicional, usamos presente simples na parte do 'if' ('If it rains') e 'will' no resultado ('I'll stay').",
            explanation_en="In the 1st conditional, use present simple in the 'if' clause ('If it rains') and 'will' in the result.",
        ),
        ex_wb(
            eid="en9_2_2",
            prompt_pt="Monte em inglês: 'Se chover, eu vou pegar o metrô.'",
            prompt_en="Build in English: 'If it rains, I'll take the subway.'",
            source_text="Se chover, eu vou pegar o metrô.",
            word_bank=["subway", "I'll", "it", "take", "If", "the", "rains", "rained", "would"],
            accepted_answers=[
                "If it rains, I'll take the subway",
                "If it rains I'll take the subway",
                "If it rains, I will take the subway",
                "If it rains I will take the subway",
            ],
            audio_text="If it rains, I'll take the subway.",
        ),
        ex_ls(
            eid="en9_2_3",
            prompt_pt="Ouça a frase com 'unless' e marque o significado correto:",
            prompt_en="Listen to the 'unless' sentence and pick its meaning:",
            audio_text="I won't go to the concert unless I finish my project tonight.",
            options=[
                "Eu não irei ao show a menos que termine meu projeto hoje à noite.",
                "Eu irei ao show mesmo sem terminar meu projeto.",
                "Eu já terminei meu projeto e não preciso ir ao show.",
            ],
            correct_answer="Eu não irei ao show a menos que termine meu projeto hoje à noite.",
        ),
        ex_sp(
            eid="en9_2_4",
            prompt_pt="Pratique a 1ª Condicional em voz alta:",
            prompt_en="Practice saying a 1st Conditional sentence aloud:",
            source_text="If I save up enough money, I'll visit Lisbon",
            audio_text="If I save up enough money, I'll visit Lisbon.",
            phonetic="/ɪf aɪ seɪv ʌp ɪˈnʌf ˈmʌni aɪl ˈvɪzɪt ˈlɪzbən/",
            accepted_answers=[
                "if i save up enough money i'll visit lisbon",
                "if i save up enough money i will visit lisbon",
            ],
        ),
        ex_tt(
            eid="en9_2_5",
            prompt_pt="Traduza para o inglês: 'Se você praticar todo dia, você vai melhorar.'",
            prompt_en="Translate into English: 'If you practice every day, you will improve.'",
            source_text="Se você praticar todo dia, você vai melhorar.",
            accepted_answers=[
                "If you practice every day, you will improve.",
                "If you practice every day, you will improve",
                "If you practice every day, you'll improve.",
                "If you practice every day, you'll improve",
                "If you practise every day, you will improve",
                "If you practice every day you will improve",
                "If you practice every day you'll improve",
            ],
        ),
        ex_mp(
            eid="en9_2_6",
            prompt_pt="Combine as metades e termos da 1ª Condicional:",
            prompt_en="Match the 1st Conditional terms and meanings:",
            pairs=[
                ("If it rains", "Se chover"),
                ("unless", "a menos que"),
                ("I'll stay home", "eu ficarei em casa"),
                ("save up", "economizar / juntar"),
                ("succeed", "ter sucesso"),
            ],
        ),
    ],
)

_u9_l3 = lesson(
    lid="en_u9_l3",
    title_pt="Segunda Condicional",
    title_en="Second Conditional",
    icon="spark",
    xp_reward=35,
    kind="skill",
    vocab_items=[
        vocab(
            word="imagine",
            translation="imaginar",
            phonetic="/ɪˈmædʒɪn/",
            example_sentence="Imagine how life would change if we moved abroad.",
            example_translation="Imagine como a vida mudaria se nos mudássemos para o exterior.",
        ),
        vocab(
            word="abroad",
            translation="no exterior / para fora do país",
            phonetic="/əˈbrɔːd/",
            example_sentence="If I studied abroad, I would make friends from everywhere.",
            example_translation="Se eu estudasse no exterior, faria amigos de todos os lugares.",
        ),
        vocab(
            word="fluent",
            translation="fluente",
            phonetic="/ˈfluːənt/",
            example_sentence="If I were fluent, I would apply for international roles.",
            example_translation="Se eu fosse fluente, me candidataria a vagas internacionais.",
        ),
        vocab(
            word="salary",
            translation="salário",
            phonetic="/ˈsæləri/",
            example_sentence="Would you relocate if they offered a higher salary?",
            example_translation="Você se mudaria de cidade se oferecessem um salário maior?",
        ),
        vocab(
            word="relocate",
            translation="mudar-se de cidade ou país",
            phonetic="/ˌriːˈloʊkeɪt/",
            example_sentence="If my company asked me to relocate, I'd say yes.",
            example_translation="Se minha empresa pedisse para eu me mudar, eu diria sim.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en9_3_1",
            prompt_pt="Qual frase expressa um cenário hipotético/imaginário (2ª Condicional)?",
            prompt_en="Which sentence expresses a hypothetical/imaginary scenario (2nd Conditional)?",
            source_text=None,
            options=[
                "If I lived in Lisbon, I'd walk by the ocean every day.",
                "If it rains today, I'll take my umbrella.",
                "I'm going to send the email by five o'clock.",
                "You should take one tablet after breakfast.",
            ],
            correct_answer="If I lived in Lisbon, I'd walk by the ocean every day.",
            audio_text="If I lived in Lisbon, I'd walk by the ocean every day.",
            explanation_pt="A 2ª condicional usa 'If + passado' ('lived') + 'would/'d' ('I'd walk') para imaginar situações irreais ou improváveis agora.",
            explanation_en="The 2nd conditional pairs 'If + past simple' ('lived') with 'would/'d' ('I'd walk') for hypothetical situations.",
        ),
        ex_fb(
            eid="en9_3_2",
            prompt_pt="Complete a 2ª Condicional com o verbo correto:",
            prompt_en="Complete the 2nd Conditional with the right verb form:",
            source_text="If I ___ fluent in three languages, I would work as an interpreter.",
            options=["were", "am", "will be", "would be"],
            correct_answer="were",
            audio_text="If I were fluent in three languages, I would work as an interpreter.",
            explanation_pt="Na 2ª condicional, 'If I were...' é a forma clássica para situações hipotéticas (e nunca 'would be' logo depois de 'if').",
            explanation_en="In the 2nd conditional, 'If I were...' is standard for hypothetical situations (never 'would be' right after 'if').",
        ),
        ex_wb(
            eid="en9_3_3",
            prompt_pt="Monte em inglês: 'Se eu morasse lá, eu aprenderia rápido.'",
            prompt_en="Build in English: 'If I lived there, I'd learn fast.'",
            source_text="Se eu morasse lá, eu aprenderia rápido.",
            word_bank=["there", "fast", "lived", "I'd", "If", "learn", "I", "live", "I'll"],
            accepted_answers=[
                "If I lived there, I'd learn fast",
                "If I lived there I'd learn fast",
                "If I lived there, I would learn fast",
                "If I lived there I would learn fast",
            ],
            audio_text="If I lived there, I'd learn fast.",
        ),
        ex_dl(
            eid="en9_3_4",
            prompt_pt="Maya pergunta o que você faria em uma hipótese de carreira. Responda usando a 2ª Condicional:",
            prompt_en="Maya asks a hypothetical career question. Answer with the 2nd Conditional:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="If a startup abroad offered you a dream job, would you relocate?",
            audio_text="If a startup abroad offered you a dream job, would you relocate?",
            reply_prefix="You:",
            options=[
                "Honestly, if the salary covered my rent, I'd relocate in a heartbeat!",
                "If it rains tomorrow, I'll restart my router.",
                "I've had a sore throat since Tuesday.",
            ],
            correct_answer="Honestly, if the salary covered my rent, I'd relocate in a heartbeat!",
        ),
        ex_lt(
            eid="en9_3_5",
            prompt_pt="Ouça a hipótese e digite exatamente o que ouvir:",
            prompt_en="Listen to the hypothetical sentence and type what you hear:",
            audio_text="If we had more time, we would travel abroad.",
            accepted_answers=[
                "If we had more time, we would travel abroad.",
                "If we had more time, we would travel abroad",
                "If we had more time, we'd travel abroad.",
                "If we had more time, we'd travel abroad",
            ],
        ),
        ex_sp(
            eid="en9_3_6",
            prompt_pt="Pratique a contração 'I'd' na 2ª Condicional:",
            prompt_en="Practice saying 'I'd' in the 2nd Conditional:",
            source_text="If I lived near the coast, I'd swim every morning",
            audio_text="If I lived near the coast, I'd swim every morning.",
            phonetic="/ɪf aɪ lɪvd nɪr ðə koʊst aɪd swɪm ˈevri ˈmɔːrnɪŋ/",
            accepted_answers=[
                "if i lived near the coast i'd swim every morning",
                "if i lived near the coast i would swim every morning",
            ],
        ),
        ex_tt(
            eid="en9_3_7",
            prompt_pt="Traduza para o inglês (2ª Condicional): 'Se eu tivesse um salário maior, eu compraria uma casa.'",
            prompt_en="Translate into English (2nd Conditional): 'If I had a higher salary, I would buy a house.'",
            source_text="Se eu tivesse um salário maior, eu compraria uma casa.",
            accepted_answers=[
                "If I had a higher salary, I would buy a house.",
                "If I had a higher salary, I would buy a house",
                "If I had a higher salary, I'd buy a house.",
                "If I had a higher salary, I'd buy a house",
                "If I had a bigger salary, I would buy a house",
                "If I had a bigger salary, I'd buy a house",
            ],
        ),
    ],
)

_u9_l4 = lesson(
    lid="en_u9_l4",
    title_pt="Modais de Possibilidade",
    title_en="Modals of Possibility",
    icon="brain_fsrs",
    xp_reward=35,
    kind="skill",
    vocab_items=[
        vocab(
            word="might",
            translation="pode ser que / talvez (possibilidade)",
            phonetic="/maɪt/",
            example_sentence="It might rain later, so bring a jacket.",
            example_translation="Pode ser que chova mais tarde, então leve uma jaqueta.",
        ),
        vocab(
            word="could",
            translation="poderia / pode ser que",
            phonetic="/kʊd/",
            example_sentence="This delay could push our meeting back an hour.",
            example_translation="Este atraso pode adiar nossa reunião em uma hora.",
        ),
        vocab(
            word="must be",
            translation="deve ser / deve estar (dedução forte)",
            phonetic="/mʌst biː/",
            example_sentence="The lights are off; everyone must be gone already.",
            example_translation="As luzes estão apagadas; todos já devem ter ido embora.",
        ),
        vocab(
            word="perhaps",
            translation="talvez",
            phonetic="/pərˈhæps/",
            example_sentence="Perhaps we could work remotely on Fridays.",
            example_translation="Talvez pudéssemos trabalhar remotamente às sextas.",
        ),
        vocab(
            word="unlikely",
            translation="improvável",
            phonetic="/ʌnˈlaɪkli/",
            example_sentence="With clear skies, a flight delay is unlikely.",
            example_translation="Com céu limpo, um atraso de voo é improvável.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en9_4_1",
            prompt_pt="Você vê alguém bocejando depois de um voo de 12 horas. Qual modal expressa dedução lógica forte?",
            prompt_en="Someone is yawning after a 12-hour flight. Which modal shows strong logical deduction?",
            source_text="You just flew overnight—you ___ exhausted!",
            options=["must be", "might never be", "could unlikely be", "wouldn't be"],
            correct_answer="must be",
            audio_text="You just flew overnight—you must be exhausted!",
            explanation_pt="Usamos 'must be' quando temos fortes indícios de que algo é verdade agora.",
            explanation_en="We use 'must be' when evidence strongly suggests something is true right now.",
        ),
        ex_fb(
            eid="en9_4_2",
            prompt_pt="Escolha o modal correto para uma possibilidade incerta (não certeza):",
            prompt_en="Choose the right modal for uncertain possibility:",
            source_text="I'm not sure yet, but Leo ___ join us for dinner after his standup.",
            options=["might", "must be", "going to", "had better to"],
            correct_answer="might",
            audio_text="I'm not sure yet, but Leo might join us for dinner after his standup.",
            explanation_pt="'Might + verbo' indica possibilidade aberta ('talvez ele venha').",
            explanation_en="'Might + base verb' expresses an open possibility ('perhaps he will join').",
        ),
        ex_dl(
            eid="en9_4_3",
            prompt_pt="O trem parou por causa da chuva forte. Faça uma suposição realista com modais:",
            prompt_en="The train stopped because of heavy rain. Make a realistic guess with modals:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="Why hasn't Maya answered her phone yet?",
            audio_text="Why hasn't Maya answered her phone yet?",
            reply_prefix="You:",
            options=[
                "She could still be on the subway without signal, or she might be in a meeting.",
                "She must be buying an unlikely headache.",
                "If she lived there, I'll attach the report.",
            ],
            correct_answer="She could still be on the subway without signal, or she might be in a meeting.",
        ),
        ex_ls(
            eid="en9_4_4",
            prompt_pt="Ouça e escolha a frase correspondente:",
            prompt_en="Listen and select the matching sentence:",
            audio_text="With all that preparation, she must be ready for the interview.",
            options=[
                "Com toda aquela preparação, ela deve estar pronta para a entrevista.",
                "Ela acha improvável conseguir se preparar a tempo.",
                "Talvez ela cancele a entrevista na semana que vem.",
            ],
            correct_answer="Com toda aquela preparação, ela deve estar pronta para a entrevista.",
        ),
        ex_wb(
            eid="en9_4_5",
            prompt_pt="Monte em inglês: 'O voo pode atrasar por causa da chuva.'",
            prompt_en="Build in English: 'The flight might be delayed due to rain.'",
            source_text="O voo pode atrasar por causa da chuva.",
            word_bank=["rain", "delayed", "might", "The", "to", "flight", "be", "due", "must", "unlikely"],
            accepted_answers=[
                "The flight might be delayed due to rain",
                "The flight could be delayed due to rain",
            ],
            audio_text="The flight might be delayed due to rain.",
        ),
        ex_mp(
            eid="en9_4_6",
            prompt_pt="Relacione cada modal ou advérbio ao seu grau de certeza:",
            prompt_en="Match each modal or adverb to its meaning:",
            pairs=[
                ("might", "talvez / pode ser que"),
                ("could", "poderia / é possível"),
                ("must be", "deve ser (quase certeza)"),
                ("perhaps", "talvez (advérbio)"),
                ("unlikely", "improvável"),
            ],
        ),
    ],
)

_u9_l5 = lesson(
    lid="en_u9_l5",
    title_pt="Revisão Final B1: Seção 3",
    title_en="Section B1 Milestone Review",
    icon="tier_sapphire",
    xp_reward=50,
    kind="review",
    vocab_items=[
        vocab(
            word="milestone",
            translation="marco importante / conquista",
            phonetic="/ˈmaɪlstoʊn/",
            example_sentence="Finishing Section 3 is a major milestone in your English.",
            example_translation="Concluir a Seção 3 é um grande marco no seu inglês.",
        ),
        vocab(
            word="long-term",
            translation="de longo prazo",
            phonetic="/lɔːŋ tɜːrm/",
            example_sentence="Saving every month supports my long-term goals.",
            example_translation="Economizar todo mês apoia minhas metas de longo prazo.",
        ),
        vocab(
            word="take a chance",
            translation="arriscar-se / aproveitar a oportunidade",
            phonetic="/teɪk ə tʃæns/",
            example_sentence="If I got a job offer abroad, I'd take a chance.",
            example_translation="Se eu recebesse uma proposta no exterior, eu arriscaria.",
        ),
        vocab(
            word="look forward to",
            translation="estar ansioso(a) por / aguardar com expectativa",
            phonetic="/lʊk ˈfɔːrwərd tuː/",
            example_sentence="I am looking forward to starting my new role.",
            example_translation="Estou animado para começar meu novo cargo.",
        ),
        vocab(
            word="confident",
            translation="confiante",
            phonetic="/ˈkɑːnfɪdənt/",
            example_sentence="Now you feel confident speaking in meetings and trips.",
            example_translation="Agora você se sente confiante falando em reuniões e viagens.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en9_5_1",
            prompt_pt="Integre trabalho, saúde e futuro nesta conversa de revisão:",
            prompt_en="Bring together work, health, and future plans in this review dialogue:",
            speaker_name="Maya",
            speaker_voice_id=1,
            source_text="If I finish this project on schedule, I'm going to take Friday off and finally rest!",
            audio_text="If I finish this project on schedule, I'm going to take Friday off and finally rest!",
            reply_prefix="You:",
            options=[
                "Great plan! You've worked hard—you must be exhausted. You should enjoy a slow weekend!",
                "Sorry, my prescription is on mute.",
                "If it rained yesterday, I'll attach my headache.",
            ],
            correct_answer="Great plan! You've worked hard—you must be exhausted. You should enjoy a slow weekend!",
        ),
        ex_fb(
            eid="en9_5_2",
            prompt_pt="Complete usando 'look forward to' corretamente (atenção à preposição 'to'!):",
            prompt_en="Complete using 'look forward to' correctly (watch the preposition 'to'!):",
            source_text="I am really looking forward to ___ my new team in Lisbon next week.",
            options=["meeting", "meet", "met", "will meet"],
            correct_answer="meeting",
            audio_text="I am really looking forward to meeting my new team in Lisbon next week.",
            explanation_pt="Em 'look forward to', o 'to' é preposição, por isso o próximo verbo vem com -ing ('meeting').",
            explanation_en="In 'look forward to', 'to' is a preposition, so the following verb takes -ing ('meeting').",
        ),
        ex_wb(
            eid="en9_5_3",
            prompt_pt="Monte em inglês (2ª Condicional): 'Se eu trabalhasse fora, seria confiante.'",
            prompt_en="Build in English (2nd Conditional): 'If I worked abroad, I'd feel confident.'",
            source_text="Se eu trabalhasse fora, eu me sentiria confiante.",
            word_bank=["abroad", "confident", "If", "I'd", "worked", "feel", "I", "work", "I'll"],
            accepted_answers=[
                "If I worked abroad, I'd feel confident",
                "If I worked abroad I'd feel confident",
                "If I worked abroad, I would feel confident",
                "If I worked abroad I would feel confident",
            ],
            audio_text="If I worked abroad, I'd feel confident.",
        ),
        ex_ls(
            eid="en9_5_4",
            prompt_pt="Ouça e selecione a afirmação que resume o áudio:",
            prompt_en="Listen and pick the matching statement:",
            audio_text="You'd better confirm the dosage before traveling, or the trip might get complicated.",
            options=[
                "É melhor confirmar a dosagem antes de viajar, senão a viagem pode complicar.",
                "Se chover na viagem, eu vou remarcar o exame de rotina.",
                "Ele disse que já está curado e vai trabalhar hoje à noite.",
            ],
            correct_answer="É melhor confirmar a dosagem antes de viajar, senão a viagem pode complicar.",
        ),
        ex_lt(
            eid="en9_5_5",
            prompt_pt="Ouça e digite a frase marco de nível B1:",
            prompt_en="Listen and type the B1 milestone sentence:",
            audio_text="If we stay on schedule, we'll reach our goal.",
            accepted_answers=[
                "If we stay on schedule, we'll reach our goal.",
                "If we stay on schedule, we'll reach our goal",
                "If we stay on schedule, we will reach our goal.",
                "If we stay on schedule, we will reach our goal",
            ],
        ),
        ex_sp(
            eid="en9_5_6",
            prompt_pt="Diga em voz alta celebrando o marco da Seção 3:",
            prompt_en="Speak aloud celebrating your Section 3 milestone:",
            source_text="I feel confident about my future goals and plans",
            audio_text="I feel confident about my future goals and plans.",
            phonetic="/aɪ fiːl ˈkɑːnfɪdənt əˈbaʊt maɪ ˈfjuːtʃər ɡoʊlz ænd plænz/",
            accepted_answers=["i feel confident about my future goals and plans"],
        ),
        ex_tt(
            eid="en9_5_7",
            prompt_pt="Traduza para o inglês: 'Se eu morasse perto do trabalho, eu iria caminhando.'",
            prompt_en="Translate into English: 'If I lived near work, I'd walk.'",
            source_text="Se eu morasse perto do trabalho, eu iria caminhando.",
            accepted_answers=[
                "If I lived near work, I'd walk.",
                "If I lived near work, I'd walk",
                "If I lived near work, I would walk.",
                "If I lived near work, I would walk",
                "If I lived close to work, I'd walk",
                "If I lived close to work, I would walk",
            ],
        ),
    ],
)

_u9_story = story(
    sid="en_story_9",
    title_pt="A Mudança para Lisboa",
    title_en="Moving to Lisbon",
    subtitle_pt="Maya conversa com Tom sobre seus planos de mudança, hipóteses e promessas antes do embarque.",
    subtitle_en="Maya talks with Tom about her relocation plans, conditionals, and promises before boarding.",
    icon="plane",
    duration_min=4,
    xp_reward=50,
    lines=[
        story_nar(
            sid="ens9_1",
            text="Maya sits at a sidewalk café with two packed suitcases and a notebook full of goals. Tom walks up carrying two coffees.",
            translation_pt="Maya está sentada em um café na calçada com duas malas prontas e um caderno cheio de metas. Tom se aproxima trazendo dois cafés.",
            translation_en="Maya sits at a sidewalk café with two packed suitcases and a notebook full of goals. Tom walks up carrying two coffees.",
            voice_id=6,
        ),
        story_dlg(
            sid="ens9_2",
            speaker="Tom",
            avatar="avatar_tom",
            text="Your passport and boarding pass are already on the table—you must be excited about moving to Lisbon!",
            translation_pt="Seu passaporte e cartão de embarque já estão na mesa — você deve estar animada com a mudança para Lisboa!",
            translation_en="Your passport and boarding pass are already on the table—you must be excited about moving to Lisbon!",
        ),
        story_dlg(
            sid="ens9_3",
            speaker="Maya",
            avatar="avatar_maya",
            text="I am! I'm going to start my new design job on Monday, and I might rent an apartment near the river.",
            translation_pt="Estou sim! Vou começar meu novo trabalho de design na segunda-feira, e talvez eu alugue um apartamento perto do rio.",
            translation_en="I am! I'm going to start my new design job on Monday, and I might rent an apartment near the river.",
        ),
        story_q(
            sid="ens9_q1",
            question_pt="Qual plano Maya já definiu para segunda-feira em Lisboa?",
            question_en="What plan has Maya already settled for Monday in Lisbon?",
            options=[
                "Começar seu novo trabalho de design",
                "Comprar duas malas novas no aeroporto",
                "Fazer uma consulta médica de rotina",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="ens9_4",
            speaker="Tom",
            avatar="avatar_tom",
            text="If I relocated to Lisbon, I'd drink espresso and eat warm pastries every morning! What if work gets busy during your evening classes?",
            translation_pt="Se eu me mudasse para Lisboa, tomaria espresso e comeria doces quentinhos toda manhã! E se o trabalho ficar corrido durante suas aulas à noite?",
            translation_en="If I relocated to Lisbon, I'd drink espresso and eat warm pastries every morning! What if work gets busy during your evening classes?",
        ),
        story_dlg(
            sid="ens9_5",
            speaker="Maya",
            avatar="avatar_maya",
            text="If my schedule gets too tight, I'll switch to weekend classes. Hey—could you check on my apartment plants until Saturday?",
            translation_pt="Se minha agenda ficar apertada demais, vou mudar para as aulas de fim de semana. Ei — você poderia dar uma olhada nas plantas do meu apartamento até sábado?",
            translation_en="If my schedule gets too tight, I'll switch to weekend classes. Hey—could you check on my apartment plants until Saturday?",
        ),
        story_dlg(
            sid="ens9_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="Of course, I'll water them tomorrow morning! And if you feel homesick, I'll book a flight and visit you soon.",
            translation_pt="Claro, eu vou regá-las amanhã de manhã! E se você sentir saudade de casa, eu compro uma passagem e vou te visitar em breve.",
            translation_en="Of course, I'll water them tomorrow morning! And if you feel homesick, I'll book a flight and visit you soon.",
        ),
        story_q(
            sid="ens9_q2",
            question_pt="O que Tom promete espontaneamente fazer para ajudar Maya?",
            question_en="What does Tom spontaneously promise to do to help Maya?",
            options=[
                "Trabalhar no lugar dela na segunda-feira",
                "Regar as plantas dela amanhã de manhã",
                "Cancelar a própria viagem para sempre",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="ens9_7",
            speaker="Maya",
            avatar="avatar_maya",
            text="Deal! I'm looking forward to showing you around—Lisbon could become your favorite city too.",
            translation_pt="Combinado! Estou ansiosa para te mostrar a cidade — Lisboa pode acabar virando sua cidade favorita também.",
            translation_en="Deal! I'm looking forward to showing you around—Lisbon could become your favorite city too.",
        ),
        story_match(
            sid="ens9_match",
            pairs=[
                ("I'm going to start", "Eu vou começar (plano)"),
                ("I'll water them", "Eu vou regá-las (oferta)"),
                ("If I relocated", "Se eu me mudasse"),
                ("must be", "deve estar"),
            ],
        ),
    ],
)

u9 = unit(
    uid="en_u9",
    number=9,
    section=SECTION_NUM,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR_LEVEL,
    title_pt="Planos Futuros, Metas & Condicionais",
    title_en="Future Plans, Goals & Conditionals",
    subtitle_pt="Compare 'will' e 'going to', domine a 1ª e a 2ª condicional e expresse possibilidades com modais.",
    subtitle_en="Contrast 'will' and 'going to', master 1st and 2nd conditionals, and express possibility with modals.",
    theme_color="#4F46E5",
    chest_id="en_u9_chest",
    guidebook=_u9_guidebook,
    lessons=[_u9_l1, _u9_l2, _u9_l3, _u9_l4, _u9_l5],
    story=_u9_story,
)

UNITS = [u7, u8, u9]
