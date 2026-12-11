"""Section 2 (A2 — City, Travel & Past) curriculum for OpenLingo's English course."""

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

SECTION = 2
SECTION_TITLE_PT = "Seção 2: Cidade, Viagem & Passado"
SECTION_TITLE_EN = "Section 2: City, Travel & Past"
CEFR = "A2"


# ---------------------------------------------------------------------------
# Unit 4: Airport, Hotel & Directions
# ---------------------------------------------------------------------------

u4_guidebook = guidebook(
    overview_pt=(
        "Nesta unidade A2, você ganha autonomia para viajar por cidades de língua "
        "inglesa: do portão de embarque ao balcão do hotel, passando por táxi, metrô "
        "e direções precisas na rua."
    ),
    overview_en=(
        "In this A2 unit, you gain independence while traveling in English-speaking "
        "cities: from the airport gate to the hotel front desk, riding taxis and the "
        "metro, and following clear street directions."
    ),
    tips=[
        tip(
            title_pt="Preposições de lugar e direção (at, on, across from, between)",
            title_en="Prepositions of place and direction (at, on, across from, between)",
            body_pt=(
                "Use 'at' para pontos exatos (at gate twelve, at the corner), 'on' para "
                "andares e ruas (on the fourth floor, on Main Street) e 'across from' "
                "para indicar 'em frente a / do outro lado da rua'. Para dar direções, "
                "use o imperativo direto: 'Turn left', 'Go straight for two blocks'."
            ),
            body_en=(
                "Use 'at' for specific points (at gate twelve, at the corner), 'on' for "
                "floors and streets (on the fourth floor, on Main Street), and 'across from' "
                "for the opposite side of a street. Give directions with direct imperatives: "
                "'Turn left', 'Go straight for two blocks'."
            ),
        ),
        tip(
            title_pt="Pedidos educados com 'Could you...?' e 'Would you like...?'",
            title_en="Polite travel requests with 'Could you...?' and 'Would you like...?'",
            body_pt=(
                "Em viagens, 'Could you...?' (Você poderia...?) soa mais gentil do que "
                "'Can you...?'. Já atendentes de voo e hotel costumam perguntar "
                "'Would you like a window seat?' — responda com 'Yes, please' ou "
                "'I'd prefer an aisle seat'."
            ),
            body_en=(
                "While traveling, 'Could you...?' sounds more polite than 'Can you...?'. "
                "Airline and hotel staff often ask 'Would you like a window seat?' — reply "
                "with 'Yes, please' or 'I'd prefer an aisle seat'."
            ),
        ),
        tip(
            title_pt="Substantivos incontáveis de viagem: 'luggage' e 'baggage'",
            title_en="Uncountable travel nouns: 'luggage' and 'baggage'",
            body_pt=(
                "Em inglês, 'luggage' e 'baggage' (bagagem) são sempre incontáveis: nunca "
                "diga 'two luggages'. Prefira 'two bags', 'two suitcases' ou 'a piece of "
                "luggage'. Além disso, 'check in' é o verbo (fazer check-in), enquanto "
                "'check-in' é o substantivo ou adjetivo."
            ),
            body_en=(
                "In English, 'luggage' and 'baggage' are always uncountable — never say "
                "'two luggages'. Say 'two bags', 'two suitcases', or 'a piece of luggage'. "
                "Also note 'check in' is the verb phrase, whereas 'check-in' is a noun or modifier."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Could I have a window seat, please?",
            phonetic="/kʊd aɪ hæv ə ˈwɪndoʊ siːt pliːz/",
            translation_pt="Poderia me dar um assento na janela, por favor?",
            translation_en="Could I have a window seat, please?",
        ),
        phrase(
            target="What gate does the flight leave from?",
            phonetic="/wʌt ɡeɪt dʌz ðə flaɪt liːv frʌm/",
            translation_pt="De qual portão o voo parte?",
            translation_en="What gate does the flight leave from?",
        ),
        phrase(
            target="Could you drop me off near the central station?",
            phonetic="/kʊd juː drɑːp miː ɔːf nɪr ðə ˈsentrəl ˈsteɪʃən/",
            translation_pt="Você poderia me deixar perto da estação central?",
            translation_en="Could you drop me off near the central station?",
        ),
        phrase(
            target="Is breakfast included in the reservation?",
            phonetic="/ɪz ˈbrekfəst ɪnˈkluːdɪd ɪn ðə ˌrezərˈveɪʃən/",
            translation_pt="O café da manhã está incluído na reserva?",
            translation_en="Is breakfast included in the reservation?",
        ),
        phrase(
            target="Go straight for two blocks, then turn left.",
            phonetic="/ɡoʊ streɪt fɔːr tuː blɑːks ðen tɜːrn left/",
            translation_pt="Siga reto por dois quarteirões e depois vire à esquerda.",
            translation_en="Go straight for two blocks, then turn left.",
        ),
        phrase(
            target="The pharmacy is across from the subway entrance.",
            phonetic="/ðə ˈfɑːrməsi ɪz əˈkrɔːs frʌm ðə ˈsʌbweɪ ˈentrəns/",
            translation_pt="A farmácia fica em frente à entrada do metrô.",
            translation_en="The pharmacy is across from the subway entrance.",
        ),
    ],
)

u4_l1 = lesson(
    lid="en_u4_l1",
    title_pt="Embarque & Passaporte",
    title_en="Boarding & Passport",
    icon="plane",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Boarding pass",
            translation="Cartão de embarque",
            phonetic="/ˈbɔːrdɪŋ pæs/",
            example_sentence="Please have your boarding pass ready at the gate.",
            example_translation="Por favor, tenha seu cartão de embarque em mãos no portão.",
        ),
        vocab(
            word="Gate",
            translation="Portão (de embarque)",
            phonetic="/ɡeɪt/",
            example_sentence="Our flight boards at gate twelve.",
            example_translation="Nosso voo embarca no portão doze.",
        ),
        vocab(
            word="Luggage",
            translation="Bagagem",
            phonetic="/ˈlʌɡɪdʒ/",
            example_sentence="How many pieces of luggage are you checking?",
            example_translation="Quantas peças de bagagem você está despachando?",
        ),
        vocab(
            word="Window seat",
            translation="Assento na janela",
            phonetic="/ˈwɪndoʊ siːt/",
            example_sentence="I always prefer a window seat on long flights.",
            example_translation="Eu sempre prefiro um assento na janela em voos longos.",
        ),
        vocab(
            word="Delayed",
            translation="Atrasado",
            phonetic="/dɪˈleɪd/",
            example_sentence="The flight to Chicago is delayed by twenty minutes.",
            example_translation="O voo para Chicago está atrasado em vinte minutos.",
        ),
        vocab(
            word="Customs",
            translation="Alfândega",
            phonetic="/ˈkʌstəmz/",
            example_sentence="After baggage claim, passengers walk through customs.",
            example_translation="Depois da esteira de bagagens, os passageiros passam pela alfândega.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en4_1_1",
            prompt_pt="Como se diz \"Cartão de embarque\" em inglês?",
            prompt_en="How do you say \"Cartão de embarque\" in English?",
            source_text="Cartão de embarque",
            options=[
                ("Boarding pass", "ticket"),
                ("Window seat", "plane"),
                ("Passport control", "id_card"),
                ("Front desk", "hotel"),
            ],
            correct_answer="Boarding pass",
            audio_text="Boarding pass",
            explanation_pt="\"Boarding pass\" é o cartão (impresso ou no celular) necessário para embarcar.",
            explanation_en="A \"boarding pass\" is the document needed to board your plane.",
        ),
        ex_fb(
            eid="en4_1_2",
            prompt_pt="Complete a frase do agente de embarque:",
            prompt_en="Complete the gate agent's sentence:",
            source_text="Please show your passport and ___ at the gate.",
            audio_text="Please show your passport and boarding pass at the gate.",
            options=["boarding pass", "luggage", "elevator"],
            correct_answer="boarding pass",
            explanation_pt="No portão de embarque, você apresenta o passaporte e o \"boarding pass\".",
            explanation_en="At the boarding gate, you show your passport and boarding pass.",
        ),
        ex_wb(
            eid="en4_1_3",
            prompt_pt="Monte em inglês: \"Minha bagagem está no aeroporto\"",
            prompt_en="Build in English: \"My luggage is at the airport\"",
            source_text="Minha bagagem está no aeroporto",
            audio_text="My luggage is at the airport.",
            word_bank=["My", "luggage", "is", "at", "the", "airport", "luggages", "hotel", "ticket"],
            accepted_answers=[
                "My luggage is at the airport",
                "My luggage is at the airport.",
            ],
            explanation_pt="Lembre: \"luggage\" é incontável e usa verbo no singular (is).",
            explanation_en="Remember: \"luggage\" is uncountable and takes singular 'is'.",
        ),
        ex_ls(
            eid="en4_1_4",
            prompt_pt="Ouça o aviso no aeroporto e escolha o significado:",
            prompt_en="Listen to the airport announcement and choose its meaning:",
            audio_text="Flight two forty is delayed by thirty minutes.",
            options=[
                "O voo 240 está atrasado em 30 minutos",
                "O voo 240 sai no horário previsto",
                "O portão mudou para o número 30",
            ],
            correct_answer="O voo 240 está atrasado em 30 minutos",
            explanation_pt="\"Delayed by thirty minutes\" significa atrasado em trinta minutos.",
            explanation_en="\"Delayed by thirty minutes\" means the flight is 30 minutes late.",
        ),
        ex_sp(
            eid="en4_1_5",
            prompt_pt="Fale em voz alta no portão de embarque:",
            prompt_en="Speak aloud at the boarding gate:",
            source_text="Here is my passport and boarding pass",
            audio_text="Here is my passport and boarding pass.",
            phonetic="/hɪr ɪz maɪ ˈpæspɔːrt ænd ˈbɔːrdɪŋ pæs/",
            accepted_answers=[
                "here is my passport and boarding pass",
                "here's my passport and boarding pass",
            ],
        ),
        ex_dl(
            eid="en4_1_6",
            prompt_pt="Responda à atendente do balcão:",
            prompt_en="Reply to the airline agent:",
            speaker_name="Agent",
            speaker_voice_id=3,
            source_text="Would you like a window seat or an aisle seat?",
            audio_text="Would you like a window seat or an aisle seat?",
            reply_prefix="You:",
            options=[
                "A window seat, please.",
                "Yes, the customs desk is delayed.",
                "Turn left after the boarding pass.",
            ],
            correct_answer="A window seat, please.",
            explanation_pt="Para escolher entre janela (window) e corredor (aisle), responda educadamente com \"please\".",
            explanation_en="To choose between a window seat and an aisle seat, answer politely with \"please\".",
        ),
    ],
)

u4_l2 = lesson(
    lid="en_u4_l2",
    title_pt="Táxi & Metrô",
    title_en="Taxi & Metro",
    icon="ticket",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Subway",
            translation="Metrô",
            phonetic="/ˈsʌbweɪ/",
            example_sentence="Taking the subway is faster than a taxi at rush hour.",
            example_translation="Pegar o metrô é mais rápido que táxi na hora do rush.",
        ),
        vocab(
            word="Platform",
            translation="Plataforma",
            phonetic="/ˈplætfɔːrm/",
            example_sentence="The downtown train leaves from platform two.",
            example_translation="O trem para o centro sai da plataforma dois.",
        ),
        vocab(
            word="Transfer",
            translation="Baldeação / Fazer conexão",
            phonetic="/ˈtrænsfɜːr/",
            example_sentence="You need to transfer to the green line at Union Square.",
            example_translation="Você precisa fazer baldeação para a linha verde na Union Square.",
        ),
        vocab(
            word="Drop off",
            translation="Deixar (alguém de carro)",
            phonetic="/drɑːp ɔːf/",
            example_sentence="The taxi driver dropped us off right outside the museum.",
            example_translation="O motorista de táxi nos deixou bem em frente ao museu.",
        ),
        vocab(
            word="Fare",
            translation="Tarifa / Valor da passagem",
            phonetic="/fer/",
            example_sentence="What is the subway fare for a single ride?",
            example_translation="Qual é a tarifa do metrô para uma viagem avulsa?",
        ),
        vocab(
            word="Get off",
            translation="Descer (do metrô ou ônibus)",
            phonetic="/ɡet ɔːf/",
            example_sentence="Get off at the third stop and walk north.",
            example_translation="Desça na terceira parada e caminhe para o norte.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="en4_2_1",
            prompt_pt="Combine os termos de transporte:",
            prompt_en="Match the transit terms:",
            pairs=[
                ("Subway", "Metrô"),
                ("Platform", "Plataforma"),
                ("Fare", "Tarifa"),
                ("Transfer", "Baldeação"),
                ("Get off", "Descer"),
            ],
        ),
        ex_fb(
            eid="en4_2_2",
            prompt_pt="Complete a orientação no metrô:",
            prompt_en="Complete the subway direction:",
            source_text="We need to ___ at Central Station to catch the blue line.",
            audio_text="We need to get off at Central Station to catch the blue line.",
            options=["get off", "check in", "turn on"],
            correct_answer="get off",
            explanation_pt="Para sair de trens, metrôs e ônibus em inglês, usamos o phrasal verb \"get off\".",
            explanation_en="To exit trains, subways, and buses, use the phrasal verb \"get off\".",
        ),
        ex_wb(
            eid="en4_2_3",
            prompt_pt="Traduza para o inglês: \"Você poderia me deixar no hotel?\"",
            prompt_en="Translate into English: \"Could you drop me off at the hotel?\"",
            source_text="Você poderia me deixar no hotel?",
            audio_text="Could you drop me off at the hotel?",
            word_bank=["Could", "you", "drop", "me", "off", "at", "the", "hotel", "pick", "subway", "under"],
            accepted_answers=[
                "Could you drop me off at the hotel",
                "Could you drop me off at the hotel?",
            ],
            explanation_pt="\"Drop me off\" significa deixar alguém em um ponto combinado de carro ou táxi.",
            explanation_en="\"Drop me off\" means to let someone out of a car or taxi at a destination.",
        ),
        ex_lt(
            eid="en4_2_4",
            prompt_pt="Ouça e digite a instrução do passageiro:",
            prompt_en="Listen and type the transit instruction:",
            audio_text="Take the green line to downtown",
            accepted_answers=[
                "Take the green line to downtown",
                "Take the green line to downtown.",
            ],
            hint_pt="Comece com Take the...",
            hint_en="Start with Take the...",
        ),
        ex_sp(
            eid="en4_2_5",
            prompt_pt="Pergunte o valor da corrida ao motorista:",
            prompt_en="Ask the driver about the fare:",
            source_text="How much is the fare to downtown",
            audio_text="How much is the fare to downtown?",
            phonetic="/haʊ mʌtʃ ɪz ðə fer tuː ˌdaʊnˈtaʊn/",
            accepted_answers=["how much is the fare to downtown"],
        ),
        ex_tt(
            eid="en4_2_6",
            prompt_pt="Escreva em inglês: \"Qual plataforma vai para o centro?\"",
            prompt_en="Write in English: \"Which platform goes downtown?\"",
            source_text="Qual plataforma vai para o centro?",
            accepted_answers=[
                "Which platform goes downtown?",
                "Which platform goes downtown",
                "What platform goes downtown?",
                "What platform goes downtown",
                "Which platform goes to downtown?",
                "Which platform goes to downtown",
            ],
            hint_pt="Use Which platform goes...",
            hint_en="Use Which platform goes...",
        ),
    ],
)

u4_l3 = lesson(
    lid="en_u4_l3",
    title_pt="Check-in no Hotel",
    title_en="Checking Into the Hotel",
    icon="hotel",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Check in",
            translation="Fazer check-in",
            phonetic="/tʃek ɪn/",
            example_sentence="Guests can check in after three in the afternoon.",
            example_translation="Os hóspedes podem fazer check-in depois das três da tarde.",
        ),
        vocab(
            word="Check out",
            translation="Fazer check-out",
            phonetic="/tʃek aʊt/",
            example_sentence="We have to check out by eleven tomorrow morning.",
            example_translation="Temos que fazer check-out até as onze amanhã de manhã.",
        ),
        vocab(
            word="Key card",
            translation="Cartão-chave",
            phonetic="/kiː kɑːrd/",
            example_sentence="Tap your key card on the door to unlock the room.",
            example_translation="Encoste seu cartão-chave na porta para destrancar o quarto.",
        ),
        vocab(
            word="Elevator",
            translation="Elevador",
            phonetic="/ˈelɪveɪtər/",
            example_sentence="Take the elevator to the fifth floor.",
            example_translation="Pegue o elevador até o quinto andar.",
        ),
        vocab(
            word="Included",
            translation="Incluído",
            phonetic="/ɪnˈkluːdɪd/",
            example_sentence="Wi-Fi and breakfast are included in the room rate.",
            example_translation="Wi-Fi e café da manhã estão incluídos na diária.",
        ),
        vocab(
            word="Front desk",
            translation="Recepção",
            phonetic="/frʌnt desk/",
            example_sentence="Call the front desk if you need extra towels.",
            example_translation="Ligue para a recepção se precisar de toalhas extras.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en4_3_1",
            prompt_pt="O que significa a pergunta \"What time is check-out?\"?",
            prompt_en="What does \"What time is check-out?\" mean?",
            source_text="What time is check-out?",
            audio_text="What time is check-out?",
            options=[
                "Que horas é a saída do hotel?",
                "Onde fica o elevador?",
                "O café da manhã está incluído?",
                "Posso pagar com cartão?",
            ],
            correct_answer="Que horas é a saída do hotel?",
            explanation_pt="\"Check-out\" é o horário limite para entregar o cartão do quarto e encerrar a estadia.",
            explanation_en="\"Check-out\" refers to the time you leave the hotel and return your key.",
        ),
        ex_dl(
            eid="en4_3_2",
            prompt_pt="Responda à recepcionista do hotel:",
            prompt_en="Reply to the hotel receptionist:",
            speaker_name="Receptionist",
            speaker_voice_id=2,
            source_text="Your room is on the fourth floor. The elevator is on your right.",
            audio_text="Your room is on the fourth floor. The elevator is on your right.",
            reply_prefix="You:",
            options=[
                "Thank you! Is breakfast included?",
                "Yes, the subway platform is delayed.",
                "Please drop me off at gate twelve.",
            ],
            correct_answer="Thank you! Is breakfast included?",
            explanation_pt="Após receber a chave do quarto, perguntar se o café está incluído é muito comum.",
            explanation_en="After getting your room details, asking if breakfast is included is natural.",
        ),
        ex_fb(
            eid="en4_3_3",
            prompt_pt="Complete o aviso da recepção:",
            prompt_en="Complete the front desk reminder:",
            source_text="Please leave your ___ at the front desk before noon.",
            audio_text="Please leave your key card at the front desk before noon.",
            options=["key card", "window seat", "traffic light"],
            correct_answer="key card",
            explanation_pt="Hotéis modernos usam \"key card\" (cartão-chave) em vez de chave metálica.",
            explanation_en="Modern hotels use a \"key card\" instead of a traditional metal key.",
        ),
        ex_ls(
            eid="en4_3_4",
            prompt_pt="Ouça o pedido do hóspede e escolha o que ele quer:",
            prompt_en="Listen to the guest's request and pick what they want:",
            audio_text="Excuse me, could we have two extra towels in room four ten?",
            options=[
                "Duas toalhas extras no quarto 410",
                "Um segundo cartão-chave no saguão",
                "Estender o check-out até as quatro",
            ],
            correct_answer="Duas toalhas extras no quarto 410",
            explanation_pt="\"Two extra towels\" significa duas toalhas extras.",
            explanation_en="\"Two extra towels\" means two additional bath towels.",
        ),
        ex_wb(
            eid="en4_3_5",
            prompt_pt="Monte em inglês: \"Nós queremos fazer check-in cedo\"",
            prompt_en="Build in English: \"We want to check in early\"",
            source_text="Nós queremos fazer check-in cedo",
            audio_text="We want to check in early.",
            word_bank=["We", "want", "to", "check", "in", "early", "out", "late", "airport"],
            accepted_answers=[
                "We want to check in early",
                "We want to check in early.",
            ],
            explanation_pt="\"Check in\" (sem hífen) é o verbo usado depois de \"want to\".",
            explanation_en="\"Check in\" (two words) is the verb phrase used after \"want to\".",
        ),
        ex_sp(
            eid="en4_3_6",
            prompt_pt="Pratique esta pergunta na recepção:",
            prompt_en="Practice this front desk question:",
            source_text="Is breakfast included in the price",
            audio_text="Is breakfast included in the price?",
            phonetic="/ɪz ˈbrekfəst ɪnˈkluːdɪd ɪn ðə praɪs/",
            accepted_answers=["is breakfast included in the price"],
        ),
    ],
)

u4_l4 = lesson(
    lid="en_u4_l4",
    title_pt="Pedindo Direções",
    title_en="Asking Directions",
    icon="compass",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Block",
            translation="Quarteirão / Quadra",
            phonetic="/blɑːk/",
            example_sentence="Walk three blocks and you will see the train station.",
            example_translation="Caminhe três quarteirões e você verá a estação de trem.",
        ),
        vocab(
            word="Across from",
            translation="Em frente a / Do outro lado de",
            phonetic="/əˈkrɔːs frʌm/",
            example_sentence="The coffee shop is across from the central library.",
            example_translation="A cafeteria fica em frente à biblioteca central.",
        ),
        vocab(
            word="Traffic light",
            translation="Semáforo",
            phonetic="/ˈtræfɪk laɪt/",
            example_sentence="Turn right at the second traffic light.",
            example_translation="Vire à direita no segundo semáforo.",
        ),
        vocab(
            word="Corner",
            translation="Esquina",
            phonetic="/ˈkɔːrnər/",
            example_sentence="There is a small bakery on the corner.",
            example_translation="Há uma pequena padaria na esquina.",
        ),
        vocab(
            word="Between",
            translation="Entre (dois pontos)",
            phonetic="/bɪˈtwiːn/",
            example_sentence="The pharmacy is between the bank and the hotel.",
            example_translation="A farmácia fica entre o banco e o hotel.",
        ),
        vocab(
            word="Go straight",
            translation="Seguir reto",
            phonetic="/ɡoʊ streɪt/",
            example_sentence="Go straight until you reach the park.",
            example_translation="Siga reto até chegar ao parque.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en4_4_1",
            prompt_pt="O que significa \"The museum is across from the park\"?",
            prompt_en="What does \"The museum is across from the park\" mean?",
            source_text="The museum is across from the park.",
            audio_text="The museum is across from the park.",
            options=[
                "O museu fica em frente ao parque (do outro lado da rua)",
                "O museu fica atrás do parque",
                "O museu fica dentro do parque",
                "O museu fica a dez quarteirões do parque",
            ],
            correct_answer="O museu fica em frente ao parque (do outro lado da rua)",
            explanation_pt="\"Across from\" indica que um lugar está do outro lado da rua, de frente para o outro.",
            explanation_en="\"Across from\" means facing something on the opposite side of the street.",
        ),
        ex_fb(
            eid="en4_4_2",
            prompt_pt="Complete a instrução de direção:",
            prompt_en="Complete the street direction:",
            source_text="Walk two ___ and turn left at the traffic light.",
            audio_text="Walk two blocks and turn left at the traffic light.",
            options=["blocks", "gates", "fares"],
            correct_answer="blocks",
            explanation_pt="\"Two blocks\" significa dois quarteirões.",
            explanation_en="\"Two blocks\" means two city street blocks.",
        ),
        ex_wb(
            eid="en4_4_3",
            prompt_pt="Traduza para o inglês: \"Vire à esquerda na esquina\"",
            prompt_en="Translate into English: \"Turn left at the corner\"",
            source_text="Vire à esquerda na esquina",
            audio_text="Turn left at the corner.",
            word_bank=["Turn", "left", "at", "the", "corner", "right", "between", "block"],
            accepted_answers=[
                "Turn left at the corner",
                "Turn left at the corner.",
            ],
        ),
        ex_lt(
            eid="en4_4_4",
            prompt_pt="Ouça e digite onde fica o banco:",
            prompt_en="Listen and type where the bank is located:",
            audio_text="The bank is between the hotel and the cafe",
            accepted_answers=[
                "The bank is between the hotel and the cafe",
                "The bank is between the hotel and the cafe.",
                "The bank is between the hotel and the café",
                "The bank is between the hotel and the café.",
            ],
        ),
        ex_mp(
            eid="en4_4_5",
            prompt_pt="Associe cada expressão de direção à tradução:",
            prompt_en="Match each direction term to its Portuguese meaning:",
            pairs=[
                ("Across from", "Em frente a"),
                ("Block", "Quarteirão"),
                ("Traffic light", "Semáforo"),
                ("Corner", "Esquina"),
                ("Go straight", "Seguir reto"),
            ],
        ),
        ex_tt(
            eid="en4_4_6",
            prompt_pt="Escreva em inglês: \"Como chego até o museu?\"",
            prompt_en="Write in English: \"How do I get to the museum?\"",
            source_text="Como chego até o museu?",
            accepted_answers=[
                "How do I get to the museum?",
                "How do I get to the museum",
                "How can I get to the museum?",
                "How can I get to the museum",
            ],
            hint_pt="Use How do I get to...",
            hint_en="Use How do I get to...",
        ),
    ],
)

u4_l5 = lesson(
    lid="en_u4_l5",
    title_pt="Revisão de Viagem",
    title_en="Travel Review",
    kind="review",
    icon="trophy",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="Baggage claim",
            translation="Esteira de bagagens",
            phonetic="/ˈbæɡɪdʒ kleɪm/",
            example_sentence="Wait for your suitcase at baggage claim two.",
            example_translation="Espere sua mala na esteira de bagagens dois.",
        ),
        vocab(
            word="Lobby",
            translation="Saguão",
            phonetic="/ˈlɑːbi/",
            example_sentence="I will meet you in the hotel lobby at eight.",
            example_translation="Eu encontro você no saguão do hotel às oito.",
        ),
        vocab(
            word="Next to",
            translation="Ao lado de",
            phonetic="/nekst tuː/",
            example_sentence="The ticket machine is next to the main entrance.",
            example_translation="A máquina de bilhetes fica ao lado da entrada principal.",
        ),
        vocab(
            word="Schedule",
            translation="Horário / Cronograma",
            phonetic="/ˈskedʒuːl/",
            example_sentence="Let's check the metro schedule before leaving.",
            example_translation="Vamos conferir o horário do metrô antes de sair.",
        ),
        vocab(
            word="Tourist map",
            translation="Mapa turístico",
            phonetic="/ˈtʊrɪst mæp/",
            example_sentence="They picked up a free tourist map at the front desk.",
            example_translation="Eles pegaram um mapa turístico gratuito na recepção.",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en4_5_1",
            prompt_pt="Complete o diálogo na rua:",
            prompt_en="Complete the street conversation:",
            speaker_name="Local",
            speaker_voice_id=5,
            source_text="Excuse me, are you looking for the subway entrance?",
            audio_text="Excuse me, are you looking for the subway entrance?",
            reply_prefix="You:",
            options=[
                "Yes! Do I go straight or turn left here?",
                "No, my boarding pass is on the fourth floor.",
                "Yes, I have two luggages in the elevator.",
            ],
            correct_answer="Yes! Do I go straight or turn left here?",
        ),
        ex_fb(
            eid="en4_5_2",
            prompt_pt="Complete com o substantivo incontável correto:",
            prompt_en="Complete with the right uncountable noun:",
            source_text="Take the elevator to the lobby and leave your ___ at the front desk.",
            audio_text="Take the elevator to the lobby and leave your luggage at the front desk.",
            options=["luggage", "luggages", "corners"],
            correct_answer="luggage",
            explanation_pt="\"Luggage\" nunca vai para o plural com -s em inglês.",
            explanation_en="\"Luggage\" never takes a plural -s in English.",
        ),
        ex_wb(
            eid="en4_5_3",
            prompt_pt="Monte em inglês: \"O hotel fica em frente à estação\"",
            prompt_en="Build in English: \"The hotel is across from the station\"",
            source_text="O hotel fica em frente à estação",
            audio_text="The hotel is across from the station.",
            word_bank=["The", "hotel", "is", "across", "from", "the", "station", "between", "under", "gate"],
            accepted_answers=[
                "The hotel is across from the station",
                "The hotel is across from the station.",
            ],
        ),
        ex_ls(
            eid="en4_5_4",
            prompt_pt="Ouça as direções e escolha o caminho certo:",
            prompt_en="Listen to the directions and choose the right route:",
            audio_text="Go straight for three blocks, then turn right after the traffic light.",
            options=[
                "Siga reto por 3 quarteirões e vire à direita após o semáforo",
                "Vire à esquerda na esquina e desça na plataforma 3",
                "Pegue o táxi em frente ao portão de embarque",
            ],
            correct_answer="Siga reto por 3 quarteirões e vire à direita após o semáforo",
        ),
        ex_lt(
            eid="en4_5_5",
            prompt_pt="Ouça e escreva a pergunta sobre o voo:",
            prompt_en="Listen and type the flight question:",
            audio_text="Is my flight on time or delayed?",
            accepted_answers=[
                "Is my flight on time or delayed?",
                "Is my flight on time or delayed",
            ],
        ),
        ex_sp(
            eid="en4_5_6",
            prompt_pt="Pratique pedir ao motorista de táxi:",
            prompt_en="Practice asking the taxi driver:",
            source_text="Could you drop me off near the central station",
            audio_text="Could you drop me off near the central station?",
            phonetic="/kʊd juː drɑːp miː ɔːf nɪr ðə ˈsentrəl ˈsteɪʃən/",
            accepted_answers=["could you drop me off near the central station"],
        ),
        ex_tt(
            eid="en4_5_7",
            prompt_pt="Escreva em inglês: \"Onde fica a esteira de bagagens?\"",
            prompt_en="Write in English: \"Where is baggage claim?\"",
            source_text="Onde fica a esteira de bagagens?",
            accepted_answers=[
                "Where is baggage claim?",
                "Where is baggage claim",
                "Where is the baggage claim?",
                "Where is the baggage claim",
                "Where's baggage claim?",
                "Where's the baggage claim?",
            ],
        ),
    ],
)

u4_story = story(
    sid="en_story_4",
    title_pt="Portão Errado no Aeroporto",
    title_en="Wrong Gate at the Airport",
    subtitle_pt="Tom corre contra o relógio e pede ajuda para Claire antes do embarque.",
    subtitle_en="Tom races the clock and asks Claire for help before boarding closes.",
    icon="plane",
    duration_min=4,
    xp_reward=40,
    lines=[
        story_nar(
            sid="en_s4_1",
            text="It is seven in the morning at Kennedy Airport. Tom runs toward Gate Twelve with his suitcase.",
            translation_pt="São sete da manhã no Aeroporto Kennedy. Tom corre em direção ao Portão Doze com sua mala.",
            translation_en="It is seven in the morning at Kennedy Airport. Tom runs toward Gate Twelve with his suitcase.",
            voice_id=0,
        ),
        story_dlg(
            sid="en_s4_2",
            speaker="Tom",
            avatar="avatar_tom",
            text="Excuse me, Claire! Is this the boarding line for the flight to Chicago?",
            translation_pt="Com licença, Claire! Esta é a fila de embarque para o voo para Chicago?",
            translation_en="Excuse me, Claire! Is this the boarding line for the flight to Chicago?",
        ),
        story_dlg(
            sid="en_s4_3",
            speaker="Claire",
            avatar="avatar_claire",
            text="No, Tom. This gate is for Boston! Let me check your boarding pass.",
            translation_pt="Não, Tom. Este portão é para Boston! Deixe-me olhar seu cartão de embarque.",
            translation_en="No, Tom. This gate is for Boston! Let me check your boarding pass.",
        ),
        story_q(
            sid="en_s4_q1",
            question_pt="Por que Tom não pode embarcar no Portão Doze?",
            question_en="Why can't Tom board at Gate Twelve?",
            options=[
                "O voo dele foi cancelado por neblina",
                "Aquele portão é para Boston, não para Chicago",
                "Ele esqueceu o passaporte no táxi",
            ],
            correct_index=1,
        ),
        story_dlg(
            sid="en_s4_4",
            speaker="Tom",
            avatar="avatar_tom",
            text="Oh no! It says Gate Twenty-Four! Where is Gate Twenty-Four?",
            translation_pt="Ah, não! Diz Portão Vinte e Quatro! Onde fica o Portão Vinte e Quatro?",
            translation_en="Oh no! It says Gate Twenty-Four! Where is Gate Twenty-Four?",
        ),
        story_dlg(
            sid="en_s4_5",
            speaker="Claire",
            avatar="avatar_claire",
            text="Don't worry, your flight is delayed ten minutes. Go straight past the cafe and turn left.",
            translation_pt="Não se preocupe, seu voo está atrasado dez minutos. Siga reto passando pelo café e vire à esquerda.",
            translation_en="Don't worry, your flight is delayed ten minutes. Go straight past the cafe and turn left.",
        ),
        story_dlg(
            sid="en_s4_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="Across from the bookstore? Thank you so much, Claire!",
            translation_pt="Em frente à livraria? Muito obrigado mesmo, Claire!",
            translation_en="Across from the bookstore? Thank you so much, Claire!",
        ),
        story_nar(
            sid="en_s4_7",
            text="Tom sprints down the hallway and reaches Gate Twenty-Four just in time to board.",
            translation_pt="Tom corre pelo corredor e chega ao Portão Vinte e Quatro bem a tempo de embarcar.",
            translation_en="Tom sprints down the hallway and reaches Gate Twenty-Four just in time to board.",
            voice_id=0,
        ),
        story_q(
            sid="en_s4_q2",
            question_pt="Que direção Claire deu para Tom encontrar o portão certo?",
            question_en="What directions did Claire give Tom to find the right gate?",
            options=[
                "Seguir reto passando pelo café e virar à esquerda",
                "Descer de elevador até o saguão principal",
                "Voltar para a esteira de bagagens",
            ],
            correct_index=0,
        ),
        story_match(
            sid="en_s4_match",
            pairs=[
                ("Boarding pass", "Cartão de embarque"),
                ("Delayed", "Atrasado"),
                ("Suitcase", "Mala"),
                ("Turn left", "Virar à esquerda"),
                ("Across from", "Em frente a"),
            ],
        ),
    ],
)

u4 = unit(
    uid="en_u4",
    number=4,
    section=SECTION,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR,
    title_pt="Aeroporto, Hotel & Direções",
    title_en="Airport, Hotel & Directions",
    subtitle_pt="Embarque no aeroporto, use táxi e metrô, faça check-in e peça direções na cidade.",
    subtitle_en="Board your flight, ride taxis and the metro, check into hotels, and ask for directions.",
    theme_color="#0284C7",
    chest_id="en_u4_chest",
    guidebook=u4_guidebook,
    story=u4_story,
    lessons=[u4_l1, u4_l2, u4_l3, u4_l4, u4_l5],
)


# ---------------------------------------------------------------------------
# Unit 5: Shopping, Prices & Dining Out
# ---------------------------------------------------------------------------

u5_guidebook = guidebook(
    overview_pt=(
        "Em lojas e restaurantes, o nível A2 pede segurança para experimentar roupas, "
        "falar de tamanhos, entender descontos, pedir pratos específicos e dividir a "
        "conta com gorjeta."
    ),
    overview_en=(
        "In shops and restaurants, A2 proficiency means comfortably trying on clothes, "
        "discussing sizes and discounts, ordering specific dishes, and handling the check "
        "and tipping."
    ),
    tips=[
        tip(
            title_pt="'Too' + adjetivo vs. adjetivo + 'enough' e 'one / ones'",
            title_en="'Too' + adjective vs. adjective + 'enough' and 'one / ones'",
            body_pt=(
                "Use 'too' antes do adjetivo para indicar excesso ('too tight' = apertado "
                "demais; 'too expensive' = caro demais). Use 'enough' depois do adjetivo "
                "('big enough' = grande o bastante). Para evitar repetir um substantivo, "
                "use 'one' no singular e 'ones' no plural: 'I prefer the blue one'."
            ),
            body_en=(
                "Place 'too' before an adjective to show excess ('too tight', 'too expensive'), "
                "and 'enough' after an adjective ('big enough'). Avoid repeating nouns by "
                "using 'one' (singular) or 'ones' (plural): 'I prefer the blue one'."
            ),
        ),
        tip(
            title_pt="Preços, descontos e 'How much is / are...?'",
            title_en="Prices, discounts, and 'How much is / are...?'",
            body_pt=(
                "Para itens no singular use 'How much is this jacket?'; para itens sempre "
                "no plural (shoes, jeans, pants, sneakers), use 'How much are these jeans?'. "
                "Preços são falados em blocos ('$42.50' = 'forty-two fifty'), e '30% off' "
                "significa trinta por cento de desconto."
            ),
            body_en=(
                "Use 'How much is this jacket?' for singular items and 'How much are these jeans?' "
                "for plural-only items (shoes, jeans, pants, sneakers). Prices are spoken in "
                "pairs ('$42.50' = 'forty-two fifty'), and '30% off' means thirty percent discount."
            ),
        ),
        tip(
            title_pt="Fazendo pedidos com 'I'll have...' e ponto da carne",
            title_en="Ordering with 'I'll have...' and steak temperatures",
            body_pt=(
                "Ao decidir no cardápio, nativos dizem 'I'll have the salmon' (Vou querer o "
                "salmão) em vez de 'I want'. Para carnes, os pontos mais comuns são 'rare' "
                "(malpassada), 'medium rare' (ao ponto para mal), 'medium' (ao ponto) e "
                "'well done' (bem passada)."
            ),
            body_en=(
                "When ordering at a restaurant, native speakers say 'I'll have the salmon' "
                "rather than 'I want'. Common steak temperatures are 'rare', 'medium rare', "
                "'medium', and 'well done'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="Can I try this jacket on in a medium?",
            phonetic="/kæn aɪ traɪ ðɪs ˈdʒækɪt ɑːn ɪn ə ˈmiːdiəm/",
            translation_pt="Posso experimentar esta jaqueta no tamanho M?",
            translation_en="Can I try this jacket on in a medium?",
        ),
        phrase(
            target="These boots are too tight. Do you have a larger size?",
            phonetic="/ðiːz buːts ɑːr tuː taɪt duː juː hæv ə ˈlɑːrdʒər saɪz/",
            translation_pt="Estas botas estão apertadas demais. Vocês têm um tamanho maior?",
            translation_en="These boots are too tight. Do you have a larger size?",
        ),
        phrase(
            target="Is this sweater on sale today?",
            phonetic="/ɪz ðɪs ˈswetər ɑːn seɪl təˈdeɪ/",
            translation_pt="Este suéter está em promoção hoje?",
            translation_en="Is this sweater on sale today?",
        ),
        phrase(
            target="I'll have the steak medium rare and sparkling water.",
            phonetic="/aɪl hæv ðə steɪk ˈmiːdiəm rer ænd ˈspɑːrklɪŋ ˈwɔːtər/",
            translation_pt="Vou querer o bife ao ponto para mal e água com gás.",
            translation_en="I'll have the steak medium rare and sparkling water.",
        ),
        phrase(
            target="Could we split the check, please?",
            phonetic="/kʊd wiː splɪt ðə tʃek pliːz/",
            translation_pt="Poderíamos dividir a conta, por favor?",
            translation_en="Could we split the check, please?",
        ),
        phrase(
            target="How much should we leave for the tip?",
            phonetic="/haʊ mʌtʃ ʃʊd wiː liːv fɔːr ðə tɪp/",
            translation_pt="Quanto devemos deixar de gorjeta?",
            translation_en="How much should we leave for the tip?",
        ),
    ],
)

u5_l1 = lesson(
    lid="en_u5_l1",
    title_pt="Roupas & Tamanhos",
    title_en="Clothes & Sizes",
    icon="accessory_scarf",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Try on",
            translation="Experimentar (roupa)",
            phonetic="/traɪ ɑːn/",
            example_sentence="Can I try on this coat before buying it?",
            example_translation="Posso experimentar este casaco antes de comprar?",
        ),
        vocab(
            word="Too tight",
            translation="Apertado demais",
            phonetic="/tuː taɪt/",
            example_sentence="These shoes are too tight on my toes.",
            example_translation="Estes sapatos estão apertados demais nos meus dedos.",
        ),
        vocab(
            word="Fitting room",
            translation="Provador",
            phonetic="/ˈfɪtɪŋ ruːm/",
            example_sentence="The fitting rooms are at the back of the store.",
            example_translation="Os provadores ficam nos fundos da loja.",
        ),
        vocab(
            word="Size",
            translation="Tamanho / Número",
            phonetic="/saɪz/",
            example_sentence="What size do you wear in shirts?",
            example_translation="Qual tamanho você veste em camisas?",
        ),
        vocab(
            word="Jacket",
            translation="Jaqueta",
            phonetic="/ˈdʒækɪt/",
            example_sentence="That denim jacket fits you really well.",
            example_translation="Aquela jaqueta jeans veste super bem em você.",
        ),
        vocab(
            word="Loose",
            translation="Largo / Folgado",
            phonetic="/luːs/",
            example_sentence="The large sweater feels a bit loose on me.",
            example_translation="O suéter tamanho G ficou um pouco folgado em mim.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en5_1_1",
            prompt_pt="O que significa \"Where is the fitting room?\"?",
            prompt_en="What does \"Where is the fitting room?\" mean?",
            source_text="Where is the fitting room?",
            audio_text="Where is the fitting room?",
            options=[
                "Onde fica o provador?",
                "Onde fica o caixa?",
                "Onde fica o guarda-volumes?",
                "Onde fica a saída de emergência?",
            ],
            correct_answer="Onde fica o provador?",
            explanation_pt="\"Fitting room\" (ou \"changing room\") é o provador de uma loja de roupas.",
            explanation_en="\"Fitting room\" is the room where you try on clothes in a shop.",
        ),
        ex_fb(
            eid="en5_1_2",
            prompt_pt="Complete a reclamação sobre o caimento:",
            prompt_en="Complete the comment about the fit:",
            source_text="This shirt is ___ tight around the shoulders.",
            audio_text="This shirt is too tight around the shoulders.",
            options=["too", "many", "much"],
            correct_answer="too",
            explanation_pt="Usamos \"too\" antes de adjetivos (too tight, too small) para indicar excesso.",
            explanation_en="Use \"too\" before adjectives (too tight, too small) to express excess.",
        ),
        ex_wb(
            eid="en5_1_3",
            prompt_pt="Monte em inglês: \"Onde posso experimentar isto?\"",
            prompt_en="Build in English: \"Where can I try this on?\"",
            source_text="Onde posso experimentar isto?",
            audio_text="Where can I try this on?",
            word_bank=["Where", "can", "I", "try", "this", "on", "wear", "off", "size"],
            accepted_answers=[
                "Where can I try this on",
                "Where can I try this on?",
            ],
            explanation_pt="Em phrasal verbs separáveis como \"try on\", o pronome \"this\" fica no meio: \"try this on\".",
            explanation_en="With separable phrasal verbs like \"try on\", pronouns go in the middle: \"try this on\".",
        ),
        ex_ls(
            eid="en5_1_4",
            prompt_pt="Ouça a cliente e escolha o que ela está perguntando:",
            prompt_en="Listen to the customer and choose what she is asking:",
            audio_text="Do you have this jacket in a larger size?",
            options=[
                "Se a loja tem essa jaqueta em um tamanho maior",
                "Se a jaqueta está com desconto no caixa",
                "Se pode trocar a jaqueta na semana que vem",
            ],
            correct_answer="Se a loja tem essa jaqueta em um tamanho maior",
            explanation_pt="\"In a larger size\" significa em um tamanho maior.",
            explanation_en="\"In a larger size\" means in a bigger clothing size.",
        ),
        ex_sp(
            eid="en5_1_5",
            prompt_pt="Peça para experimentar a peça:",
            prompt_en="Ask to try on the item:",
            source_text="Can I try this jacket on",
            audio_text="Can I try this jacket on?",
            phonetic="/kæn aɪ traɪ ðɪs ˈdʒækɪt ɑːn/",
            accepted_answers=["can i try this jacket on"],
        ),
        ex_dl(
            eid="en5_1_6",
            prompt_pt="Responda à vendedora na loja:",
            prompt_en="Reply to the sales associate:",
            speaker_name="Sales Associate",
            speaker_voice_id=3,
            source_text="How does the medium fit?",
            audio_text="How does the medium fit?",
            reply_prefix="You:",
            options=[
                "It is a little too tight. Could I try the large?",
                "Yes, I will have the salmon medium rare.",
                "Thank you, leave my luggage at the front desk.",
            ],
            correct_answer="It is a little too tight. Could I try the large?",
        ),
    ],
)

u5_l2 = lesson(
    lid="en_u5_l2",
    title_pt="Números, Preços & Descontos",
    title_en="Numbers, Prices & Discounts",
    icon="gift_open",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Discount",
            translation="Desconto",
            phonetic="/ˈdɪskaʊnt/",
            example_sentence="Students get a ten percent discount on books.",
            example_translation="Estudantes têm dez por cento de desconto em livros.",
        ),
        vocab(
            word="On sale",
            translation="Em promoção",
            phonetic="/ɑːn seɪl/",
            example_sentence="All winter coats are on sale this weekend.",
            example_translation="Todos os casacos de inverno estão em promoção neste fim de semana.",
        ),
        vocab(
            word="Receipt",
            translation="Recibo / Nota fiscal",
            phonetic="/rɪˈsiːt/",
            example_sentence="Keep your receipt in case you want to exchange it.",
            example_translation="Guarde o recibo caso queira trocar o produto.",
        ),
        vocab(
            word="Price tag",
            translation="Etiqueta de preço",
            phonetic="/praɪs tæɡ/",
            example_sentence="I cannot find the price tag on this scarf.",
            example_translation="Não consigo encontrar a etiqueta de preço neste cachecol.",
        ),
        vocab(
            word="Cash",
            translation="Dinheiro em espécie",
            phonetic="/kæʃ/",
            example_sentence="Do you prefer to pay in cash or by card?",
            example_translation="Você prefere pagar em dinheiro ou no cartão?",
        ),
        vocab(
            word="Credit card",
            translation="Cartão de crédito",
            phonetic="/ˈkredɪt kɑːrd/",
            example_sentence="My credit card works internationally.",
            example_translation="Meu cartão de crédito funciona internacionalmente.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="en5_2_1",
            prompt_pt="Combine as palavras de compras:",
            prompt_en="Match the shopping terms:",
            pairs=[
                ("On sale", "Em promoção"),
                ("Discount", "Desconto"),
                ("Receipt", "Recibo"),
                ("Cash", "Dinheiro"),
                ("Price tag", "Etiqueta de preço"),
            ],
        ),
        ex_fb(
            eid="en5_2_2",
            prompt_pt="Escolha a concordância correta para um item no plural:",
            prompt_en="Choose the correct verb for a plural item:",
            source_text="How much ___ these sneakers?",
            audio_text="How much are these sneakers?",
            options=["are", "is", "am"],
            correct_answer="are",
            explanation_pt="Como \"sneakers\" (tênis) é sempre plural, perguntamos \"How much are these sneakers?\".",
            explanation_en="Because \"sneakers\" is plural, ask \"How much are these sneakers?\".",
        ),
        ex_wb(
            eid="en5_2_3",
            prompt_pt="Traduza para o inglês: \"Tudo está com vinte por cento de desconto hoje\"",
            prompt_en="Translate into English: \"Everything is twenty percent off today\"",
            source_text="Tudo está com vinte por cento de desconto hoje",
            audio_text="Everything is twenty percent off today.",
            word_bank=["Everything", "is", "twenty", "percent", "off", "today", "are", "on", "receipt"],
            accepted_answers=[
                "Everything is twenty percent off today",
                "Everything is twenty percent off today.",
            ],
            explanation_pt="\"Twenty percent off\" é a forma natural de expressar \"20% de desconto\".",
            explanation_en="\"Twenty percent off\" is the standard way to express a 20% discount.",
        ),
        ex_lt(
            eid="en5_2_4",
            prompt_pt="Ouça e digite o preço com desconto:",
            prompt_en="Listen and type the sentence about the discounted price:",
            audio_text="The jacket costs forty-five dollars with the discount",
            accepted_answers=[
                "The jacket costs forty-five dollars with the discount",
                "The jacket costs forty five dollars with the discount",
                "The jacket costs 45 dollars with the discount",
                "The jacket costs $45 with the discount",
            ],
        ),
        ex_sp(
            eid="en5_2_5",
            prompt_pt="Pergunte se pode pagar no cartão:",
            prompt_en="Ask if you can pay by credit card:",
            source_text="Can I pay by credit card",
            audio_text="Can I pay by credit card?",
            phonetic="/kæn aɪ peɪ baɪ ˈkredɪt kɑːrd/",
            accepted_answers=[
                "can i pay by credit card",
                "can i pay with a credit card",
                "can i pay with credit card",
            ],
        ),
        ex_tt(
            eid="en5_2_6",
            prompt_pt="Escreva em inglês: \"Vocês aceitam dinheiro ou cartão?\"",
            prompt_en="Write in English: \"Do you take cash or card?\"",
            source_text="Vocês aceitam dinheiro ou cartão?",
            accepted_answers=[
                "Do you take cash or card?",
                "Do you take cash or card",
                "Do you accept cash or card?",
                "Do you accept cash or card",
                "Do you take cash or credit card?",
                "Do you accept cash or credit card?",
            ],
        ),
    ],
)

u5_l3 = lesson(
    lid="en_u5_l3",
    title_pt="Pedindo o Jantar",
    title_en="Ordering Dinner",
    icon="restaurant",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Medium rare",
            translation="Ao ponto para mal",
            phonetic="/ˈmiːdiəm rer/",
            example_sentence="I would like my steak medium rare, please.",
            example_translation="Eu gostaria do meu bife ao ponto para mal, por favor.",
        ),
        vocab(
            word="Sparkling water",
            translation="Água com gás",
            phonetic="/ˈspɑːrklɪŋ ˈwɔːtər/",
            example_sentence="Could we have a bottle of sparkling water with lemon?",
            example_translation="Poderíamos pedir uma garrafa de água com gás e limão?",
        ),
        vocab(
            word="Still water",
            translation="Água sem gás",
            phonetic="/stɪl ˈwɔːtər/",
            example_sentence="I prefer still water without ice.",
            example_translation="Eu prefiro água sem gás e sem gelo.",
        ),
        vocab(
            word="Appetizer",
            translation="Entrada (prato)",
            phonetic="/ˈæpɪtaɪzər/",
            example_sentence="Let's share the soup as an appetizer.",
            example_translation="Vamos dividir a sopa como entrada.",
        ),
        vocab(
            word="Main course",
            translation="Prato principal",
            phonetic="/meɪn kɔːrs/",
            example_sentence="For the main course, I'll have the grilled chicken.",
            example_translation="De prato principal, vou querer o frango grelhado.",
        ),
        vocab(
            word="Allergic",
            translation="Alérgico(a)",
            phonetic="/əˈlɜːrdʒɪk/",
            example_sentence="My friend is allergic to shellfish.",
            example_translation="Meu amigo é alérgico a frutos do mar.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en5_3_1",
            prompt_pt="Qual bebida significa \"água com gás\"?",
            prompt_en="Which drink means \"água com gás\"?",
            source_text="água com gás",
            options=[
                ("Sparkling water", "water"),
                ("Black coffee", "coffee"),
                ("Green tea", "tea"),
                ("Warm milk", "milk"),
            ],
            correct_answer="Sparkling water",
            audio_text="Sparkling water",
            explanation_pt="\"Sparkling water\" é água com gás; sem gás chama-se \"still water\".",
            explanation_en="\"Sparkling water\" is carbonated water; non-carbonated is \"still water\".",
        ),
        ex_dl(
            eid="en5_3_2",
            prompt_pt="Responda ao garçom sobre o ponto da carne:",
            prompt_en="Reply to the waiter about how you want your steak:",
            speaker_name="Waiter",
            speaker_voice_id=8,
            source_text="How would you like your steak cooked?",
            audio_text="How would you like your steak cooked?",
            reply_prefix="You:",
            options=[
                "Medium rare, please, with roasted potatoes.",
                "In a medium size, please.",
                "Thirty percent off today, thanks.",
            ],
            correct_answer="Medium rare, please, with roasted potatoes.",
        ),
        ex_fb(
            eid="en5_3_3",
            prompt_pt="Complete o aviso importante ao garçom:",
            prompt_en="Complete the important note to the server:",
            source_text="I'm ___ to peanuts, so please check the sauce.",
            audio_text="I'm allergic to peanuts, so please check the sauce.",
            options=["allergic", "delayed", "included"],
            correct_answer="allergic",
            explanation_pt="Use \"allergic to\" para informar alergias alimentares.",
            explanation_en="Use \"allergic to\" when mentioning food allergies.",
        ),
        ex_ls(
            eid="en5_3_4",
            prompt_pt="Ouça o pedido na mesa e escolha a opção correta:",
            prompt_en="Listen to the table order and select the right summary:",
            audio_text="For the appetizer, we will share the garlic bread, and I will have grilled salmon.",
            options=[
                "Pão de alho de entrada para dividir e salmão grelhado",
                "Sopa de entrada e bife bem passado",
                "Apenas água sem gás e sobremesa",
            ],
            correct_answer="Pão de alho de entrada para dividir e salmão grelhado",
        ),
        ex_wb(
            eid="en5_3_5",
            prompt_pt="Monte em inglês: \"Vou querer água com gás, por favor\"",
            prompt_en="Build in English: \"I'll have sparkling water, please\"",
            source_text="Vou querer água com gás, por favor",
            audio_text="I'll have sparkling water, please.",
            word_bank=["I'll", "have", "sparkling", "water", "please", "still", "want", "coffee"],
            accepted_answers=[
                "I'll have sparkling water, please",
                "I'll have sparkling water please",
                "I will have sparkling water, please",
            ],
            explanation_pt="\"I'll have...\" é a expressão mais natural para fazer pedidos à mesa.",
            explanation_en="\"I'll have...\" is the most natural way to order food or drinks.",
        ),
        ex_sp(
            eid="en5_3_6",
            prompt_pt="Peça uma entrada educadamente:",
            prompt_en="Ask to start with an appetizer:",
            source_text="Could we start with an appetizer",
            audio_text="Could we start with an appetizer?",
            phonetic="/kʊd wiː stɑːrt wɪð ən ˈæpɪtaɪzər/",
            accepted_answers=["could we start with an appetizer"],
        ),
    ],
)

u5_l4 = lesson(
    lid="en_u5_l4",
    title_pt="Pagando a Conta & Gorjeta",
    title_en="Paying the Check & Tipping",
    icon="coffee",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Split the check",
            translation="Dividir a conta",
            phonetic="/splɪt ðə tʃek/",
            example_sentence="Can we split the check three ways?",
            example_translation="Podemos dividir a conta em três partes?",
        ),
        vocab(
            word="Tip",
            translation="Gorjeta",
            phonetic="/tɪp/",
            example_sentence="In the US, a fifteen to twenty percent tip is standard.",
            example_translation="Nos EUA, uma gorjeta de quinze a vinte por cento é padrão.",
        ),
        vocab(
            word="Service charge",
            translation="Taxa de serviço",
            phonetic="/ˈsɜːrvɪs tʃɑːrdʒ/",
            example_sentence="Check the bill to see if a service charge is added.",
            example_translation="Confira a conta para ver se há taxa de serviço incluída.",
        ),
        vocab(
            word="Change",
            translation="Troco",
            phonetic="/tʃeɪndʒ/",
            example_sentence="Here is your receipt and five dollars in change.",
            example_translation="Aqui estão seu recibo e cinco dólares de troco.",
        ),
        vocab(
            word="Separate checks",
            translation="Contas separadas",
            phonetic="/ˈseprət tʃeks/",
            example_sentence="We asked the waiter for separate checks.",
            example_translation="Nós pedimos contas separadas ao garçom.",
        ),
        vocab(
            word="Keep the change",
            translation="Pode ficar com o troco",
            phonetic="/kiːp ðə tʃeɪndʒ/",
            example_sentence="Service was wonderful, so please keep the change.",
            example_translation="O atendimento foi ótimo, então pode ficar com o troco.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en5_4_1",
            prompt_pt="O que o cliente quer dizer com \"Keep the change\"?",
            prompt_en="What does the customer mean by \"Keep the change\"?",
            source_text="Keep the change",
            audio_text="Keep the change.",
            options=[
                "Pode ficar com o troco (como gorjeta)",
                "Quero trocar o prato principal",
                "Guarde a nota fiscal para mim",
                "Por favor, traga moedas pequenas",
            ],
            correct_answer="Pode ficar com o troco (como gorjeta)",
            explanation_pt="\"Keep the change\" indica ao atendente ou motorista que ele pode ficar com o troco.",
            explanation_en="\"Keep the change\" tells a server or driver to keep the leftover money as a tip.",
        ),
        ex_fb(
            eid="en5_4_2",
            prompt_pt="Complete a pergunta sobre a conta:",
            prompt_en="Complete the question about the bill:",
            source_text="Is the service charge ___ in the bill?",
            audio_text="Is the service charge included in the bill?",
            options=["included", "allergic", "loose"],
            correct_answer="included",
            explanation_pt="\"Included in the bill\" pergunta se a taxa de serviço já vem somada na conta.",
            explanation_en="\"Included in the bill\" asks whether the fee is already part of the total.",
        ),
        ex_wb(
            eid="en5_4_3",
            prompt_pt="Traduza para o inglês: \"Poderíamos ter contas separadas, por favor?\"",
            prompt_en="Translate into English: \"Could we have separate checks, please?\"",
            source_text="Poderíamos ter contas separadas, por favor?",
            audio_text="Could we have separate checks, please?",
            word_bank=["Could", "we", "have", "separate", "checks", "please", "split", "change", "cash"],
            accepted_answers=[
                "Could we have separate checks, please",
                "Could we have separate checks please",
                "Could we have separate checks, please?",
            ],
        ),
        ex_lt(
            eid="en5_4_4",
            prompt_pt="Ouça e escreva a sugestão sobre a gorjeta:",
            prompt_en="Listen and type the tipping suggestion:",
            audio_text="Let's leave a fifteen percent tip for the server",
            accepted_answers=[
                "Let's leave a fifteen percent tip for the server",
                "Let's leave a 15 percent tip for the server",
                "Let's leave a 15% tip for the server",
                "Let us leave a fifteen percent tip for the server",
            ],
        ),
        ex_mp(
            eid="en5_4_5",
            prompt_pt="Associe cada expressão de pagamento à tradução:",
            prompt_en="Match each payment expression to Portuguese:",
            pairs=[
                ("Split the check", "Dividir a conta"),
                ("Tip", "Gorjeta"),
                ("Keep the change", "Ficar com o troco"),
                ("Service charge", "Taxa de serviço"),
                ("Separate checks", "Contas separadas"),
            ],
        ),
        ex_tt(
            eid="en5_4_6",
            prompt_pt="Escreva em inglês: \"Podemos pagar a conta no cartão?\"",
            prompt_en="Write in English: \"Can we pay the check by card?\"",
            source_text="Podemos pagar a conta no cartão?",
            accepted_answers=[
                "Can we pay the check by card?",
                "Can we pay the check by card",
                "Can we pay the bill by card?",
                "Can we pay the bill by card",
                "Can we pay the check with a card?",
                "Can we pay the bill with a card?",
                "Could we pay the check by card?",
            ],
        ),
    ],
)

u5_l5 = lesson(
    lid="en_u5_l5",
    title_pt="Revisão de Compras & Restaurante",
    title_en="Shopping & Dining Review",
    kind="review",
    icon="trophy",
    xp_reward=45,
    vocab_items=[
        vocab(
            word="Refund",
            translation="Reembolso",
            phonetic="/ˈriːfʌnd/",
            example_sentence="You can get a full refund within thirty days.",
            example_translation="Você pode receber reembolso integral em até trinta dias.",
        ),
        vocab(
            word="Side dish",
            translation="Acompanhamento",
            phonetic="/saɪd dɪʃ/",
            example_sentence="Green salad is a light side dish.",
            example_translation="Salada verde é um acompanhamento leve.",
        ),
        vocab(
            word="Well done",
            translation="Bem passado",
            phonetic="/wel dʌn/",
            example_sentence="My dad always orders his burger well done.",
            example_translation="Meu pai sempre pede o hambúrguer bem passado.",
        ),
        vocab(
            word="Too expensive",
            translation="Caro demais",
            phonetic="/tuː ɪkˈspensɪv/",
            example_sentence="Those designer sunglasses are too expensive for me.",
            example_translation="Aqueles óculos de grife são caros demais para mim.",
        ),
        vocab(
            word="Table for two",
            translation="Mesa para dois",
            phonetic="/ˈteɪbəl fɔːr tuː/",
            example_sentence="Good evening, do you have a table for two?",
            example_translation="Boa noite, vocês têm uma mesa para dois?",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en5_5_1",
            prompt_pt="Responda à atendente da loja:",
            prompt_en="Reply to the clothing store clerk:",
            speaker_name="Clerk",
            speaker_voice_id=3,
            source_text="The black jacket is on sale for sixty dollars. Would you like to try it on?",
            audio_text="The black jacket is on sale for sixty dollars. Would you like to try it on?",
            reply_prefix="You:",
            options=[
                "Yes, please! Where is the fitting room?",
                "I'll have still water and an appetizer.",
                "Keep the change, platform two.",
            ],
            correct_answer="Yes, please! Where is the fitting room?",
        ),
        ex_fb(
            eid="en5_5_2",
            prompt_pt="Complete usando o modificador depois do adjetivo:",
            prompt_en="Complete using the modifier placed after an adjective:",
            source_text="These jeans aren't long ___ for me.",
            audio_text="These jeans aren't long enough for me.",
            options=["enough", "too", "many"],
            correct_answer="enough",
            explanation_pt="\"Enough\" sempre vem depois do adjetivo: \"long enough\" (comprido o bastante).",
            explanation_en="\"Enough\" always follows the adjective: \"long enough\".",
        ),
        ex_wb(
            eid="en5_5_3",
            prompt_pt="Monte em inglês: \"Eu gostaria do bife ao ponto para mal\"",
            prompt_en="Build in English: \"I'd like the steak medium rare\"",
            source_text="Eu gostaria do bife ao ponto para mal",
            audio_text="I'd like the steak medium rare.",
            word_bank=["I'd", "like", "the", "steak", "medium", "rare", "well", "done", "water"],
            accepted_answers=[
                "I'd like the steak medium rare",
                "I'd like the steak medium rare.",
                "I would like the steak medium rare",
            ],
        ),
        ex_ls(
            eid="en5_5_4",
            prompt_pt="Ouça e escolha o resumo correto da fala:",
            prompt_en="Listen and choose the right summary:",
            audio_text="Your total is eighty-four dollars, and we can split the check.",
            options=[
                "O total é 84 dólares e podemos dividir a conta",
                "A jaqueta custa 48 dólares sem desconto",
                "A taxa de serviço já está incluída no recibo",
            ],
            correct_answer="O total é 84 dólares e podemos dividir a conta",
        ),
        ex_lt(
            eid="en5_5_5",
            prompt_pt="Ouça e digite a pergunta na loja:",
            prompt_en="Listen and type the shopping question:",
            audio_text="Do you have a smaller size on sale?",
            accepted_answers=[
                "Do you have a smaller size on sale?",
                "Do you have a smaller size on sale",
            ],
        ),
        ex_sp(
            eid="en5_5_6",
            prompt_pt="Pratique pedir água com gás e a conta:",
            prompt_en="Practice asking for sparkling water and the check:",
            source_text="Excuse me, could we get sparkling water and the check",
            audio_text="Excuse me, could we get sparkling water and the check?",
            phonetic="/ɪkˈskjuːz miː kʊd wiː ɡet ˈspɑːrklɪŋ ˈwɔːtər ænd ðə tʃek/",
            accepted_answers=["excuse me could we get sparkling water and the check"],
        ),
        ex_tt(
            eid="en5_5_7",
            prompt_pt="Escreva em inglês: \"Esta jaqueta é cara demais\"",
            prompt_en="Write in English: \"This jacket is too expensive\"",
            source_text="Esta jaqueta é cara demais",
            accepted_answers=[
                "This jacket is too expensive",
                "This jacket is too expensive.",
                "This coat is too expensive",
                "This coat is too expensive.",
            ],
        ),
    ],
)

u5_story = story(
    sid="en_story_5",
    title_pt="A Jaqueta Quase Perfeita",
    title_en="The Almost-Perfect Jacket",
    subtitle_pt="Maya encontra uma promoção imperdível, mas descobre um pequeno contratempo no caixa.",
    subtitle_en="Maya spots a great sale, only to discover a small hiccup at checkout.",
    icon="accessory_scarf",
    duration_min=4,
    xp_reward=40,
    lines=[
        story_nar(
            sid="en_s5_1",
            text="Maya and Claire are shopping downtown on Saturday afternoon. Maya spots a dark green jacket in a store window.",
            translation_pt="Maya e Claire estão fazendo compras no centro no sábado à tarde. Maya avista uma jaqueta verde-escura na vitrine.",
            translation_en="Maya and Claire are shopping downtown on Saturday afternoon. Maya spots a dark green jacket in a store window.",
            voice_id=3,
        ),
        story_dlg(
            sid="en_s5_2",
            speaker="Maya",
            avatar="avatar_maya",
            text="Claire, look at that green jacket! And the sign says thirty percent off today!",
            translation_pt="Claire, olhe aquela jaqueta verde! E a placa diz trinta por cento de desconto hoje!",
            translation_en="Claire, look at that green jacket! And the sign says thirty percent off today!",
        ),
        story_dlg(
            sid="en_s5_3",
            speaker="Claire",
            avatar="avatar_claire",
            text="It looks great! Why don't you try it on in the fitting room?",
            translation_pt="Ela está linda! Por que você não experimenta no provador?",
            translation_en="It looks great! Why don't you try it on in the fitting room?",
        ),
        story_q(
            sid="en_s5_q1",
            question_pt="Por que Maya ficou animada com a jaqueta verde?",
            question_en="Why was Maya excited about the green jacket?",
            options=[
                "Ela está com 30% de desconto hoje",
                "Ela vem com um cachecol grátis",
                "Claire prometeu comprá-la de presente",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="en_s5_4",
            speaker="Maya",
            avatar="avatar_maya",
            text="Hmm, the small is too tight in the sleeves. Let me ask for a medium.",
            translation_pt="Hmm, o tamanho P está apertado demais nas mangas. Vou pedir um M.",
            translation_en="Hmm, the small is too tight in the sleeves. Let me ask for a medium.",
        ),
        story_dlg(
            sid="en_s5_5",
            speaker="Claire",
            avatar="avatar_claire",
            text="The medium fits perfectly! How much is it after the discount?",
            translation_pt="O tamanho M caiu perfeitamente! Quanto fica depois do desconto?",
            translation_en="The medium fits perfectly! How much is it after the discount?",
        ),
        story_dlg(
            sid="en_s5_6",
            speaker="Maya",
            avatar="avatar_maya",
            text="Only forty-two dollars! Wait—let me check my wallet. Oh no, I left my credit card at the restaurant!",
            translation_pt="Só quarenta e dois dólares! Espera — deixe-me olhar minha carteira. Ah não, deixei meu cartão de crédito no restaurante!",
            translation_en="Only forty-two dollars! Wait—let me check my wallet. Oh no, I left my credit card at the restaurant!",
        ),
        story_nar(
            sid="en_s5_7",
            text="Claire laughs and pays with her card so Maya does not miss the sale, and they agree to split dinner later.",
            translation_pt="Claire dá risada e paga com o cartão dela para Maya não perder a promoção, e elas combinam de dividir o jantar mais tarde.",
            translation_en="Claire laughs and pays with her card so Maya does not miss the sale, and they agree to split dinner later.",
            voice_id=3,
        ),
        story_q(
            sid="en_s5_q2",
            question_pt="Qual problema Maya percebeu na hora de pagar?",
            question_en="What problem did Maya notice when it was time to pay?",
            options=[
                "A loja só aceitava pagamento em dinheiro",
                "Ela deixou o cartão de crédito no restaurante",
                "O tamanho M não estava na promoção",
            ],
            correct_index=1,
        ),
        story_match(
            sid="en_s5_match",
            pairs=[
                ("Try it on", "Experimentar"),
                ("Fitting room", "Provador"),
                ("Too tight", "Apertado demais"),
                ("Thirty percent off", "Trinta por cento de desconto"),
                ("Credit card", "Cartão de crédito"),
            ],
        ),
    ],
)

u5 = unit(
    uid="en_u5",
    number=5,
    section=SECTION,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR,
    title_pt="Compras, Preços & Restaurante",
    title_en="Shopping, Prices & Dining Out",
    subtitle_pt="Escolha roupas e tamanhos, entenda preços e descontos, peça o jantar e pague a conta.",
    subtitle_en="Shop for clothes and sizes, handle prices and discounts, order dinner, and pay the check.",
    theme_color="#D97706",
    chest_id="en_u5_chest",
    guidebook=u5_guidebook,
    story=u5_story,
    lessons=[u5_l1, u5_l2, u5_l3, u5_l4, u5_l5],
)


# ---------------------------------------------------------------------------
# Unit 6: Past Tense, Memories & Weekends
# ---------------------------------------------------------------------------

u6_guidebook = guidebook(
    overview_pt=(
        "Nesta unidade final da Seção 2, você aprende a contar histórias no passado "
        "com o Simple Past: verbos regulares com '-ed', irregulares essenciais e perguntas "
        "ou negativas com 'did' e 'didn't'."
    ),
    overview_en=(
        "In this closing unit of Section 2, you learn to tell stories in the past using the "
        "Simple Past: regular '-ed' verbs, high-frequency irregular verbs, and questions or "
        "negatives with 'did' and 'didn't'."
    ),
    tips=[
        tip(
            title_pt="Verbos regulares (-ed) e seus 3 sons na pronúncia",
            title_en="Regular '-ed' past verbs and their 3 ending sounds",
            body_pt=(
                "Na escrita, some '-ed' (work -> worked, visit -> visited), '-d' quando já "
                "termina em 'e' (decide -> decided) e '-ied' após consoante + 'y' (study -> "
                "studied). Na pronúncia, '-ed' tem três sons: /t/ em 'worked', /d/ em 'stayed' "
                "e /ɪd/ somente após sons de T ou D, como 'visited' e 'decided'."
            ),
            body_en=(
                "In spelling, add '-ed' (work -> worked), '-d' after final 'e' (decide -> decided), "
                "and '-ied' after consonant + 'y' (study -> studied). In pronunciation, '-ed' has "
                "three endings: /t/ in 'worked', /d/ in 'stayed', and /ɪd/ only after T or D sounds "
                "like 'visited' and 'decided'."
            ),
        ),
        tip(
            title_pt="Verbos irregulares mais comuns (went, saw, bought, took)",
            title_en="Essential irregular past verbs (went, saw, bought, took)",
            body_pt=(
                "Muitos verbos frequentes têm forma própria na afirmativa do passado: "
                "'go -> went', 'see -> saw', 'buy -> bought', 'take -> took', 'eat -> ate', "
                "'have -> had'. A boa notícia é que a forma não muda para nenhum sujeito "
                "(I went, she went, they went)."
            ),
            body_en=(
                "Many common verbs take an irregular affirmative past form: 'go -> went', "
                "'see -> saw', 'buy -> bought', 'take -> took', 'eat -> ate', 'have -> had'. "
                "Best of all, every subject uses the exact same form (I went, she went, they went)."
            ),
        ),
        tip(
            title_pt="Perguntas com 'Did' e negativas com 'didn't' + verbo base",
            title_en="Questions with 'Did' and negatives with 'didn't' + base verb",
            body_pt=(
                "Sempre que 'did' ou 'didn't' entra na frase, o verbo principal volta à forma "
                "base (sem '-ed' e sem forma irregular): diga 'Did you go?' e 'I didn't see' — "
                "nunca 'Did you went?' ou 'I didn't saw'."
            ),
            body_en=(
                "Whenever 'did' or 'didn't' appears, the main verb returns to its base form (no '-ed' "
                "and no irregular change): say 'Did you go?' and 'I didn't see' — never "
                "'Did you went?' or 'I didn't saw'."
            ),
        ),
    ],
    key_phrases=[
        phrase(
            target="I worked late on Friday, so I stayed home.",
            phonetic="/aɪ wɜːrkt leɪt ɑːn ˈfraɪdeɪ soʊ aɪ steɪd hoʊm/",
            translation_pt="Trabalhei até tarde na sexta, então fiquei em casa.",
            translation_en="I worked late on Friday, so I stayed home.",
        ),
        phrase(
            target="We visited the history museum last Saturday.",
            phonetic="/wiː ˈvɪzɪtɪd ðə ˈhɪstəri mjuːˈziːəm læst ˈsætərdeɪ/",
            translation_pt="Nós visitamos o museu de história no sábado passado.",
            translation_en="We visited the history museum last Saturday.",
        ),
        phrase(
            target="She went to the market and bought fresh fruit.",
            phonetic="/ʃiː went tuː ðə ˈmɑːrkɪt ænd bɔːt freʃ fruːt/",
            translation_pt="Ela foi ao mercado e comprou frutas frescas.",
            translation_en="She went to the market and bought fresh fruit.",
        ),
        phrase(
            target="We took the train and saw the sunset by the lake.",
            phonetic="/wiː tʊk ðə treɪn ænd sɔː ðə ˈsʌnset baɪ ðə leɪk/",
            translation_pt="Pegamos o trem e vimos o pôr do sol perto do lago.",
            translation_en="We took the train and saw the sunset by the lake.",
        ),
        phrase(
            target="Did you enjoy your weekend trip?",
            phonetic="/dɪd juː ɪnˈdʒɔɪ jʊr ˈwiːkend trɪp/",
            translation_pt="Você curtiu a sua viagem de fim de semana?",
            translation_en="Did you enjoy your weekend trip?",
        ),
        phrase(
            target="I didn't bring an umbrella, and it rained all afternoon.",
            phonetic="/aɪ ˈdɪdnt brɪŋ ən ʌmˈbrelə ænd ɪt reɪnd ɔːl ˌæftərˈnuːn/",
            translation_pt="Eu não trouxe guarda-chuva, e choveu a tarde toda.",
            translation_en="I didn't bring an umbrella, and it rained all afternoon.",
        ),
    ],
)

u6_l1 = lesson(
    lid="en_u6_l1",
    title_pt="Verbos Regulares no Passado",
    title_en="Regular Past Verbs",
    icon="book",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Worked",
            translation="Trabalhou / Trabalhei",
            phonetic="/wɜːrkt/",
            example_sentence="I worked from nine to five yesterday.",
            example_translation="Eu trabalhei das nove às cinco ontem.",
        ),
        vocab(
            word="Visited",
            translation="Visitou / Visitei",
            phonetic="/ˈvɪzɪtɪd/",
            example_sentence="They visited their cousins in Chicago.",
            example_translation="Eles visitaram os primos em Chicago.",
        ),
        vocab(
            word="Decided",
            translation="Decidiu / Decidi",
            phonetic="/dɪˈsaɪdɪd/",
            example_sentence="We decided to cook dinner instead of going out.",
            example_translation="Nós decidimos fazer o jantar em vez de sair.",
        ),
        vocab(
            word="Stayed",
            translation="Ficou / Fiquei",
            phonetic="/steɪd/",
            example_sentence="She stayed at a small hotel near the park.",
            example_translation="Ela ficou em um pequeno hotel perto do parque.",
        ),
        vocab(
            word="Cooked",
            translation="Cozinhou / Cozinhei",
            phonetic="/kʊkt/",
            example_sentence="Leo cooked pasta for everyone on Friday night.",
            example_translation="Leo cozinhou macarrão para todo mundo na sexta à noite.",
        ),
        vocab(
            word="Yesterday",
            translation="Ontem",
            phonetic="/ˈjestərdeɪ/",
            example_sentence="It rained a lot yesterday afternoon.",
            example_translation="Choveu muito ontem à tarde.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en6_1_1",
            prompt_pt="Qual frase está corretamente no passado simples?",
            prompt_en="Which sentence is in the correct Simple Past?",
            options=[
                "We decided to walk home yesterday.",
                "We decide to walk home yesterday.",
                "We deciding to walk home yesterday.",
            ],
            correct_answer="We decided to walk home yesterday.",
            source_text=None,
            audio_text="We decided to walk home yesterday.",
            explanation_pt="Como \"decide\" já termina em -e, apenas acrescentamos -d: \"decided\".",
            explanation_en="Because \"decide\" already ends in -e, just add -d to make \"decided\".",
        ),
        ex_fb(
            eid="en6_1_2",
            prompt_pt="Complete a frase no passado:",
            prompt_en="Complete the past-tense sentence:",
            source_text="I ___ my grandparents in Boston last Sunday.",
            audio_text="I visited my grandparents in Boston last Sunday.",
            options=["visited", "visit", "visiting"],
            correct_answer="visited",
            explanation_pt="\"Last Sunday\" (domingo passado) pede o verbo no passado: \"visited\".",
            explanation_en="\"Last Sunday\" refers to finished past time, so use \"visited\".",
        ),
        ex_wb(
            eid="en6_1_3",
            prompt_pt="Monte em inglês: \"Ela trabalhou até as oito ontem à noite\"",
            prompt_en="Build in English: \"She worked until eight last night\"",
            source_text="Ela trabalhou até as oito ontem à noite",
            audio_text="She worked until eight last night.",
            word_bank=["She", "worked", "until", "eight", "last", "night", "work", "yesterday", "stays"],
            accepted_answers=[
                "She worked until eight last night",
                "She worked until eight last night.",
            ],
        ),
        ex_ls(
            eid="en6_1_4",
            prompt_pt="Ouça e escolha o que eles fizeram após o jantar:",
            prompt_en="Listen and choose what they did after dinner:",
            audio_text="After dinner, they decided to watch a classic movie.",
            options=[
                "Eles decidiram assistir a um filme clássico",
                "Eles visitaram um restaurante italiano",
                "Eles trabalharam até tarde da noite",
            ],
            correct_answer="Eles decidiram assistir a um filme clássico",
        ),
        ex_sp(
            eid="en6_1_5",
            prompt_pt="Conte o que você fez ontem:",
            prompt_en="Say what you did yesterday:",
            source_text="We stayed home and cooked pasta yesterday",
            audio_text="We stayed home and cooked pasta yesterday.",
            phonetic="/wiː steɪd hoʊm ænd kʊkt ˈpɑːstə ˈjestərdeɪ/",
            accepted_answers=["we stayed home and cooked pasta yesterday"],
        ),
        ex_tt(
            eid="en6_1_6",
            prompt_pt="Escreva em inglês: \"Eu decidi viajar ontem\"",
            prompt_en="Write in English: \"I decided to travel yesterday\"",
            source_text="Eu decidi viajar ontem",
            accepted_answers=[
                "I decided to travel yesterday",
                "I decided to travel yesterday.",
            ],
        ),
    ],
)

u6_l2 = lesson(
    lid="en_u6_l2",
    title_pt="Verbos Irregulares no Passado",
    title_en="Irregular Past Verbs",
    icon="spark",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Went",
            translation="Foi / Fui (passado de go)",
            phonetic="/went/",
            example_sentence="We went to the beach early on Saturday.",
            example_translation="Nós fomos para a praia cedo no sábado.",
        ),
        vocab(
            word="Saw",
            translation="Viu / Vi (passado de see)",
            phonetic="/sɔː/",
            example_sentence="I saw an old friend at the train station.",
            example_translation="Eu vi um velho amigo na estação de trem.",
        ),
        vocab(
            word="Bought",
            translation="Comprou / Comprei (passado de buy)",
            phonetic="/bɔːt/",
            example_sentence="Maya bought a warm scarf for her trip.",
            example_translation="Maya comprou um cachecol quentinho para a viagem.",
        ),
        vocab(
            word="Took",
            translation="Pegou / Levou / Tirou (passado de take)",
            phonetic="/tʊk/",
            example_sentence="We took the morning metro and took great photos.",
            example_translation="Pegamos o metrô da manhã e tiramos ótimas fotos.",
        ),
        vocab(
            word="Ate",
            translation="Comeu / Comi (passado de eat)",
            phonetic="/eɪt/",
            example_sentence="They ate tacos near the pier at sunset.",
            example_translation="Eles comeram tacos perto do píer no pôr do sol.",
        ),
        vocab(
            word="Last weekend",
            translation="No fim de semana passado",
            phonetic="/læst ˈwiːkend/",
            example_sentence="Last weekend we took a day trip to the lake.",
            example_translation="No fim de semana passado fizemos um passeio de um dia ao lago.",
        ),
    ],
    exercises=[
        ex_mp(
            eid="en6_2_1",
            prompt_pt="Combine cada verbo irregular no passado:",
            prompt_en="Match each irregular past verb:",
            pairs=[
                ("Go -> Went", "Ir -> Foi"),
                ("See -> Saw", "Ver -> Viu"),
                ("Buy -> Bought", "Comprar -> Comprou"),
                ("Take -> Took", "Pegar -> Pegou"),
                ("Eat -> Ate", "Comer -> Comeu"),
            ],
        ),
        ex_fb(
            eid="en6_2_2",
            prompt_pt="Complete com a forma irregular de \"take\":",
            prompt_en="Complete with the irregular past of \"take\":",
            source_text="We ___ the metro to the art museum and saw a great show.",
            audio_text="We took the metro to the art museum and saw a great show.",
            options=["took", "taked", "take"],
            correct_answer="took",
            explanation_pt="\"Take\" é irregular no passado: o correto é \"took\", nunca \"taked\".",
            explanation_en="\"Take\" is irregular in the past: use \"took\", never \"taked\".",
        ),
        ex_wb(
            eid="en6_2_3",
            prompt_pt="Traduza para o inglês: \"Ele comprou dois ingressos e viu o show\"",
            prompt_en="Translate into English: \"He bought two tickets and saw the show\"",
            source_text="Ele comprou dois ingressos e viu o show",
            audio_text="He bought two tickets and saw the show.",
            word_bank=["He", "bought", "two", "tickets", "and", "saw", "the", "show", "buy", "see", "took"],
            accepted_answers=[
                "He bought two tickets and saw the show",
                "He bought two tickets and saw the show.",
            ],
        ),
        ex_lt(
            eid="en6_2_4",
            prompt_pt="Ouça e escreva o que eles fizeram:",
            prompt_en="Listen and type what they did:",
            audio_text="They went to a quiet cafe and ate lunch",
            accepted_answers=[
                "They went to a quiet cafe and ate lunch",
                "They went to a quiet cafe and ate lunch.",
                "They went to a quiet café and ate lunch",
                "They went to a quiet café and ate lunch.",
            ],
        ),
        ex_sp(
            eid="en6_2_5",
            prompt_pt="Pratique esta frase com verbos irregulares:",
            prompt_en="Practice this sentence with irregular verbs:",
            source_text="I went to the park and saw my friend",
            audio_text="I went to the park and saw my friend.",
            phonetic="/aɪ went tuː ðə pɑːrk ænd sɔː maɪ frend/",
            accepted_answers=["i went to the park and saw my friend"],
        ),
        ex_dl(
            eid="en6_2_6",
            prompt_pt="Responda à Claire sobre suas compras:",
            prompt_en="Reply to Claire about what you bought:",
            speaker_name="Claire",
            speaker_voice_id=2,
            source_text="What did you buy at the bookstore?",
            audio_text="What did you buy at the bookstore?",
            reply_prefix="You:",
            options=[
                "I bought an English novel and took the bus home.",
                "I buyed an English novel and go home.",
                "Yes, the bookstore is across from the check-in.",
            ],
            correct_answer="I bought an English novel and took the bus home.",
        ),
    ],
)

u6_l3 = lesson(
    lid="en_u6_l3",
    title_pt="Perguntas com Did",
    title_en="Questions with Did",
    icon="chat",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Did you",
            translation="Você (fez / foi / viu...)",
            phonetic="/dɪd juː/",
            example_sentence="Did you sleep well last night?",
            example_translation="Você dormiu bem ontem à noite?",
        ),
        vocab(
            word="Didn't",
            translation="Não (auxiliar no passado)",
            phonetic="/ˈdɪdnt/",
            example_sentence="I didn't see the message until morning.",
            example_translation="Eu não vi a mensagem até de manhã.",
        ),
        vocab(
            word="Where did",
            translation="Onde ... (no passado)",
            phonetic="/wer dɪd/",
            example_sentence="Where did you have dinner on Saturday?",
            example_translation="Onde você jantou no sábado?",
        ),
        vocab(
            word="What time did",
            translation="A que horas ... (no passado)",
            phonetic="/wʌt taɪm dɪd/",
            example_sentence="What time did your flight land?",
            example_translation="A que horas o seu voo pousou?",
        ),
        vocab(
            word="Arrive",
            translation="Chegar",
            phonetic="/əˈraɪv/",
            example_sentence="Did they arrive before the museum closed?",
            example_translation="Eles chegaram antes de o museu fechar?",
        ),
        vocab(
            word="Forget",
            translation="Esquecer",
            phonetic="/fərˈɡet/",
            example_sentence="Don't forget your passport! I almost forgot mine.",
            example_translation="Não esqueça seu passaporte! Eu quase esqueci o meu.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en6_3_1",
            prompt_pt="Qual pergunta no passado está gramaticalmente correta?",
            prompt_en="Which past question is grammatically correct?",
            options=[
                "Did you go to the concert?",
                "Did you went to the concert?",
                "Were you go to the concert?",
            ],
            correct_answer="Did you go to the concert?",
            source_text=None,
            audio_text="Did you go to the concert?",
            explanation_pt="Com \"Did\", o verbo principal fica na forma base: \"Did you go?\", nunca \"Did you went?\".",
            explanation_en="With \"Did\", the main verb stays in its base form: \"Did you go?\", never \"Did you went?\".",
        ),
        ex_fb(
            eid="en6_3_2",
            prompt_pt="Complete a frase negativa no passado:",
            prompt_en="Complete the negative past sentence:",
            source_text="I ___ bring my jacket because it looked warm.",
            audio_text="I didn't bring my jacket because it looked warm.",
            options=["didn't", "don't", "wasn't"],
            correct_answer="didn't",
            explanation_pt="Usamos \"didn't\" + verbo base (\"bring\") para negar ações no passado.",
            explanation_en="Use \"didn't\" + base verb (\"bring\") to negate past actions.",
        ),
        ex_wb(
            eid="en6_3_3",
            prompt_pt="Monte em inglês: \"A que horas o trem chegou?\"",
            prompt_en="Build in English: \"What time did the train arrive?\"",
            source_text="A que horas o trem chegou?",
            audio_text="What time did the train arrive?",
            word_bank=["What", "time", "did", "the", "train", "arrive", "arrived", "does", "bus"],
            accepted_answers=[
                "What time did the train arrive",
                "What time did the train arrive?",
            ],
            explanation_pt="Depois de \"did\", usamos a forma base \"arrive\" (sem -d).",
            explanation_en="After \"did\", use the base form \"arrive\" without -d.",
        ),
        ex_ls(
            eid="en6_3_4",
            prompt_pt="Ouça a pergunta e escolha o que ela quer saber:",
            prompt_en="Listen to the question and choose what it asks:",
            audio_text="Where did you stay during your trip to Seattle?",
            options=[
                "Onde você se hospedou durante a viagem para Seattle",
                "Quando você comprou a passagem para Seattle",
                "Como estava o tempo no voo para Seattle",
            ],
            correct_answer="Onde você se hospedou durante a viagem para Seattle",
        ),
        ex_dl(
            eid="en6_3_5",
            prompt_pt="Responda à pergunta do Tom:",
            prompt_en="Reply to Tom's question:",
            speaker_name="Tom",
            speaker_voice_id=7,
            source_text="Did you finish the report before dinner?",
            audio_text="Did you finish the report before dinner?",
            reply_prefix="You:",
            options=[
                "No, I didn't finish it, so I woke up early today.",
                "Yes, I didn't finished it yesterday.",
                "Where did you stay medium rare?",
            ],
            correct_answer="No, I didn't finish it, so I woke up early today.",
        ),
        ex_tt(
            eid="en6_3_6",
            prompt_pt="Escreva em inglês: \"Você viu o filme ontem?\"",
            prompt_en="Write in English: \"Did you see the movie yesterday?\"",
            source_text="Você viu o filme ontem?",
            accepted_answers=[
                "Did you see the movie yesterday?",
                "Did you see the movie yesterday",
                "Did you watch the movie yesterday?",
                "Did you watch the movie yesterday",
            ],
        ),
    ],
)

u6_l4 = lesson(
    lid="en_u6_l4",
    title_pt="Histórias de Fim de Semana & Clima",
    title_en="Weekend Stories & Weather",
    icon="sun",
    xp_reward=35,
    vocab_items=[
        vocab(
            word="Sunny",
            translation="Ensolarado",
            phonetic="/ˈsʌni/",
            example_sentence="It was sunny and breezy on Saturday morning.",
            example_translation="Estava ensolarado e com brisa na manhã de sábado.",
        ),
        vocab(
            word="Rainy",
            translation="Chuvoso",
            phonetic="/ˈreɪni/",
            example_sentence="Because it was rainy, we visited an indoor market.",
            example_translation="Como estava chuvoso, visitamos um mercado coberto.",
        ),
        vocab(
            word="Windy",
            translation="Ventando / Com muito vento",
            phonetic="/ˈwɪndi/",
            example_sentence="It got too windy by the pier in the evening.",
            example_translation="Ficou ventando demais perto do píer à noite.",
        ),
        vocab(
            word="Cloudy",
            translation="Nublado",
            phonetic="/ˈklaʊdi/",
            example_sentence="The sky looked cloudy, so I brought a raincoat.",
            example_translation="O céu parecia nublado, então levei uma capa de chuva.",
        ),
        vocab(
            word="Picnic",
            translation="Piquenique",
            phonetic="/ˈpɪknɪk/",
            example_sentence="We had a picnic with fruit and sandwiches in the park.",
            example_translation="Fizemos um piquenique com frutas e sanduíches no parque.",
        ),
        vocab(
            word="Hike",
            translation="Trilha / Caminhada na natureza",
            phonetic="/haɪk/",
            example_sentence="They went on a three-mile hike up the hill.",
            example_translation="Eles fizeram uma trilha de três milhas morro acima.",
        ),
    ],
    exercises=[
        ex_mc(
            eid="en6_4_1",
            prompt_pt="Ouça e leia a descrição do clima. Como terminou o sábado?",
            prompt_en="Read the weather description. How did Saturday end?",
            source_text="Saturday morning was sunny, but the afternoon turned cloudy and windy.",
            audio_text="Saturday morning was sunny, but the afternoon turned cloudy and windy.",
            options=[
                "Ficou nublado e ventando à tarde",
                "Choveu forte desde o amanhecer",
                "Ficou ensolarado o dia inteiro",
            ],
            correct_answer="Ficou nublado e ventando à tarde",
        ),
        ex_mp(
            eid="en6_4_2",
            prompt_pt="Combine o vocabulário de clima e lazer:",
            prompt_en="Match the weather and weekend words:",
            pairs=[
                ("Sunny", "Ensolarado"),
                ("Rainy", "Chuvoso"),
                ("Windy", "Ventando"),
                ("Cloudy", "Nublado"),
                ("Picnic", "Piquenique"),
            ],
        ),
        ex_fb(
            eid="en6_4_3",
            prompt_pt="Complete a história de fim de semana:",
            prompt_en="Complete the weekend story:",
            source_text="It was a bright, ___ morning, perfect for a mountain hike.",
            audio_text="It was a bright, sunny morning, perfect for a mountain hike.",
            options=["sunny", "rainy", "foggy"],
            correct_answer="sunny",
            explanation_pt="\"Bright, sunny morning\" combina perfeitamente com uma manhã iluminada de sol.",
            explanation_en="\"Bright, sunny morning\" describes a clear, sunlit morning.",
        ),
        ex_lt(
            eid="en6_4_4",
            prompt_pt="Ouça e digite o que eles fizeram no domingo chuvoso:",
            prompt_en="Listen and type what they did on the rainy Sunday:",
            audio_text="On Sunday it rained, so we stayed inside and played board games",
            accepted_answers=[
                "On Sunday it rained, so we stayed inside and played board games",
                "On Sunday it rained so we stayed inside and played board games",
                "On Sunday it rained, so we stayed inside and played board games.",
            ],
        ),
        ex_wb(
            eid="en6_4_5",
            prompt_pt="Traduza para o inglês: \"Nós fizemos uma trilha no domingo passado\"",
            prompt_en="Translate into English: \"We went on a hike last Sunday\"",
            source_text="Nós fizemos uma trilha no domingo passado",
            audio_text="We went on a hike last Sunday.",
            word_bank=["We", "went", "on", "a", "hike", "last", "Sunday", "go", "picnic", "rainy"],
            accepted_answers=[
                "We went on a hike last Sunday",
                "We went on a hike last Sunday.",
            ],
            explanation_pt="Em inglês dizemos \"go on a hike\" (ou no passado, \"went on a hike\").",
            explanation_en="In English we say \"go on a hike\" (past tense: \"went on a hike\").",
        ),
        ex_sp(
            eid="en6_4_6",
            prompt_pt="Fale sobre o tempo do fim de semana:",
            prompt_en="Speak about the weekend weather:",
            source_text="The weather was sunny and warm all weekend",
            audio_text="The weather was sunny and warm all weekend.",
            phonetic="/ðə ˈweðər wʌz ˈsʌni ænd wɔːrm ɔːl ˈwiːkend/",
            accepted_answers=["the weather was sunny and warm all weekend"],
        ),
    ],
)

u6_l5 = lesson(
    lid="en_u6_l5",
    title_pt="Revisão do Passado A2",
    title_en="Section A2 Past Review",
    kind="review",
    icon="medal_gold",
    xp_reward=50,
    vocab_items=[
        vocab(
            word="Met",
            translation="Encontrou / Conheceu (passado de meet)",
            phonetic="/met/",
            example_sentence="We met outside the theater at seven.",
            example_translation="Nós nos encontramos do lado de fora do teatro às sete.",
        ),
        vocab(
            word="Had",
            translation="Teve / Tive (passado de have)",
            phonetic="/hæd/",
            example_sentence="They had a relaxing weekend at the coast.",
            example_translation="Eles tiveram um fim de semana relaxante no litoral.",
        ),
        vocab(
            word="Spent",
            translation="Passou (tempo) / Gastou (passado de spend)",
            phonetic="/spent/",
            example_sentence="I spent two hours exploring the market.",
            example_translation="Eu passei duas horas explorando o mercado.",
        ),
        vocab(
            word="Memory",
            translation="Memória / Lembrança",
            phonetic="/ˈmeməri/",
            example_sentence="That sunset hike is my favorite memory from the trip.",
            example_translation="Aquela trilha ao pôr do sol é minha lembrança favorita da viagem.",
        ),
        vocab(
            word="Unforgettable",
            translation="Inesquecível",
            phonetic="/ˌʌnfərˈɡetəbəl/",
            example_sentence="Thank you for an unforgettable Saturday!",
            example_translation="Obrigado por um sábado inesquecível!",
        ),
    ],
    exercises=[
        ex_dl(
            eid="en6_5_1",
            prompt_pt="Responda ao Leo sobre a viagem:",
            prompt_en="Reply to Leo about your trip:",
            speaker_name="Leo",
            speaker_voice_id=5,
            source_text="How was your trip? Did you visit the old neighborhood?",
            audio_text="How was your trip? Did you visit the old neighborhood?",
            reply_prefix="You:",
            options=[
                "Yes! We walked everywhere and met old friends.",
                "No, we didn't went because it was boarding pass.",
                "Yes, it is too tight in the fitting room.",
            ],
            correct_answer="Yes! We walked everywhere and met old friends.",
        ),
        ex_fb(
            eid="en6_5_2",
            prompt_pt="Complete escolhendo o verbo certo no passado:",
            prompt_en="Complete by choosing the right past verb:",
            source_text="They didn't take a taxi; they ___ to walk across the bridge.",
            audio_text="They didn't take a taxi; they decided to walk across the bridge.",
            options=["decided", "decide", "went"],
            correct_answer="decided",
            explanation_pt="Como a frase está na afirmativa do passado e traz \"to walk\", usamos \"decided\".",
            explanation_en="The second clause is affirmative past followed by \"to walk\", so use \"decided\".",
        ),
        ex_wb(
            eid="en6_5_3",
            prompt_pt="Monte em inglês: \"Eu comprei um bilhete e peguei o trem da manhã\"",
            prompt_en="Build in English: \"I bought a ticket and took the morning train\"",
            source_text="Eu comprei um bilhete e peguei o trem da manhã",
            audio_text="I bought a ticket and took the morning train.",
            word_bank=["I", "bought", "a", "ticket", "and", "took", "the", "morning", "train", "buy", "take", "bus"],
            accepted_answers=[
                "I bought a ticket and took the morning train",
                "I bought a ticket and took the morning train.",
            ],
        ),
        ex_ls(
            eid="en6_5_4",
            prompt_pt="Ouça o relato e escolha o resumo fiel:",
            prompt_en="Listen to the story and select the accurate summary:",
            audio_text="We ate at a cozy restaurant near the hotel and left a generous tip.",
            options=[
                "Comeram em um restaurante aconchegante perto do hotel e deixaram boa gorjeta",
                "Fizeram check-in no hotel e pediram duas toalhas extras",
                "Compraram jaquetas em promoção perto do restaurante",
            ],
            correct_answer="Comeram em um restaurante aconchegante perto do hotel e deixaram boa gorjeta",
        ),
        ex_lt(
            eid="en6_5_5",
            prompt_pt="Ouça e digite a pergunta completa:",
            prompt_en="Listen and type the full question:",
            audio_text="Did you see how sunny the beach was yesterday?",
            accepted_answers=[
                "Did you see how sunny the beach was yesterday?",
                "Did you see how sunny the beach was yesterday",
            ],
        ),
        ex_sp(
            eid="en6_5_6",
            prompt_pt="Fale sobre uma lembrança especial:",
            prompt_en="Speak about a special memory:",
            source_text="Last weekend was unforgettable because we visited the coast",
            audio_text="Last weekend was unforgettable because we visited the coast.",
            phonetic="/læst ˈwiːkend wʌz ˌʌnfərˈɡetəbəl bɪˈkɔːz wiː ˈvɪzɪtɪd ðə koʊst/",
            accepted_answers=["last weekend was unforgettable because we visited the coast"],
        ),
        ex_tt(
            eid="en6_5_7",
            prompt_pt="Escreva em inglês: \"Ela não trabalhou ontem, ela ficou em casa\"",
            prompt_en="Write in English: \"She didn't work yesterday, she stayed home\"",
            source_text="Ela não trabalhou ontem, ela ficou em casa",
            accepted_answers=[
                "She didn't work yesterday, she stayed home",
                "She didn't work yesterday, she stayed home.",
                "She did not work yesterday, she stayed home",
                "She did not work yesterday, she stayed home.",
                "She didn't work yesterday; she stayed home.",
                "She didn't work yesterday, she stayed at home",
            ],
            hint_pt="Lembre: didn't + work (verbo base), depois stayed...",
            hint_en="Remember: didn't + work (base verb), then stayed...",
        ),
    ],
)

u6_story = story(
    sid="en_story_6",
    title_pt="O Sábado Inesquecível",
    title_en="The Unforgettable Saturday",
    subtitle_pt="Leo conta a Tom como um sábado nublado virou uma viagem incrível ao litoral.",
    subtitle_en="Leo tells Tom how a cloudy Saturday turned into an amazing coastal trip.",
    icon="sun",
    duration_min=4,
    xp_reward=45,
    lines=[
        story_nar(
            sid="en_s6_1",
            text="On Monday morning, Leo and Tom meet at their favorite coffee shop to talk about the weekend.",
            translation_pt="Na segunda-feira de manhã, Leo e Tom se encontram na cafeteria favorita para conversar sobre o fim de semana.",
            translation_en="On Monday morning, Leo and Tom meet at their favorite coffee shop to talk about the weekend.",
            voice_id=6,
        ),
        story_dlg(
            sid="en_s6_2",
            speaker="Tom",
            avatar="avatar_tom",
            text="Hey, Leo! Did you stay home on Saturday, or did you go to the coast?",
            translation_pt="E aí, Leo! Você ficou em casa no sábado ou foi para o litoral?",
            translation_en="Hey, Leo! Did you stay home on Saturday, or did you go to the coast?",
        ),
        story_dlg(
            sid="en_s6_3",
            speaker="Leo",
            avatar="avatar_leo",
            text="I went to the coast! My sister visited town, so we took the early train.",
            translation_pt="Eu fui para o litoral! Minha irmã visitou a cidade, então pegamos o trem cedo.",
            translation_en="I went to the coast! My sister visited town, so we took the early train.",
        ),
        story_q(
            sid="en_s6_q1",
            question_pt="Como Leo e a irmã dele foram para o litoral?",
            question_en="How did Leo and his sister get to the coast?",
            options=[
                "Eles pegaram o trem cedo",
                "Eles foram de táxi à tarde",
                "Eles ficaram em casa por causa da chuva",
            ],
            correct_index=0,
        ),
        story_dlg(
            sid="en_s6_4",
            speaker="Tom",
            avatar="avatar_tom",
            text="Nice! Was it sunny? Here in the city it rained all afternoon.",
            translation_pt="Legal! Estava ensolarado? Aqui na cidade choveu a tarde toda.",
            translation_en="Nice! Was it sunny? Here in the city it rained all afternoon.",
        ),
        story_dlg(
            sid="en_s6_5",
            speaker="Leo",
            avatar="avatar_leo",
            text="It was cloudy at first, then the sun came out! We walked along the beach and bought warm seafood tacos.",
            translation_pt="Estava nublado no começo, depois o sol saiu! Caminhamos pela praia e compramos tacos quentinhos de frutos do mar.",
            translation_en="It was cloudy at first, then the sun came out! We walked along the beach and bought warm seafood tacos.",
        ),
        story_dlg(
            sid="en_s6_6",
            speaker="Tom",
            avatar="avatar_tom",
            text="That sounds amazing. Did you take any photos?",
            translation_pt="Parece incrível. Vocês tiraram algumas fotos?",
            translation_en="That sounds amazing. Did you take any photos?",
        ),
        story_dlg(
            sid="en_s6_7",
            speaker="Leo",
            avatar="avatar_leo",
            text="We took dozens! We even saw dolphins near the pier before we caught the sunset train back.",
            translation_pt="Tiramos dezenas! Até vimos golfinhos perto do píer antes de pegar o trem do pôr do sol de volta.",
            translation_en="We took dozens! We even saw dolphins near the pier before we caught the sunset train back.",
        ),
        story_q(
            sid="en_s6_q2",
            question_pt="O que Leo e a irmã viram perto do píer antes de voltar?",
            question_en="What did Leo and his sister see near the pier before heading back?",
            options=[
                "Um museu de história antigo",
                "Golfinhos perto do píer",
                "Uma loja de jaquetas em promoção",
            ],
            correct_index=1,
        ),
        story_match(
            sid="en_s6_match",
            pairs=[
                ("Visited", "Visitou"),
                ("Took the train", "Pegou o trem"),
                ("Bought", "Comprou"),
                ("Saw", "Viu"),
                ("Cloudy", "Nublado"),
            ],
        ),
    ],
)

u6 = unit(
    uid="en_u6",
    number=6,
    section=SECTION,
    section_title_pt=SECTION_TITLE_PT,
    section_title_en=SECTION_TITLE_EN,
    cefr=CEFR,
    title_pt="Passado, Memórias & Fim de Semana",
    title_en="Past Tense, Memories & Weekends",
    subtitle_pt="Conte o que fez ontem e no fim de semana com verbos regulares, irregulares e perguntas com Did.",
    subtitle_en="Talk about yesterday and weekends using regular and irregular past verbs and Did questions.",
    theme_color="#7C3AED",
    chest_id="en_u6_chest",
    guidebook=u6_guidebook,
    story=u6_story,
    lessons=[u6_l1, u6_l2, u6_l3, u6_l4, u6_l5],
)


UNITS = [u4, u5, u6]
