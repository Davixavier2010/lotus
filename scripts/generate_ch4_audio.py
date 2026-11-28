import asyncio
import edge_tts
import json
import os
from mutagen.mp3 import MP3

story_paragraphs = [
    "Durante sete anos, Kenji treinou no pátio do templo até atingir a perfeição técnica. A cinquenta passos, suas flechas cravavam sempre no centro, e o orgulho crescia em silêncio no seu peito.",
    "Certa tarde, abordou o velho mentor: — Mestre, já domino a postura e o vento. O que mais me falta para ser considerado um mestre? — Você acerta o alvo, mas ainda não sabe disparar — respondeu o velho. — Volte esta noite, sem lua, com apenas uma flecha.",
    "Na hora marcada, o pátio era breu puro. O mestre acendeu um incenso e o fincou no centro do alvo. Na distância, restou apenas uma brasa vermelha, lançando um brilho mínimo sobre a palha enquanto um fio de fumaça branca subia na brisa. — Acerte — ordenou.",
    "Kenji puxou a corda, calculando a distância e o desvio da fumaça. Não posso errar diante dele, pensou. Soltou a flecha, que atingiu a madeira longe do centro. — O vento mudou! Dê-me outra flecha — pediu, frustrado. — Sua técnica é perfeita, Kenji. O problema é que você ainda está tentando acertar. Volte amanhã.",
    "Na noite seguinte, não havia incenso, nem luz, nem fumaça. Apenas escuridão absoluta. — O alvo está no mesmo lugar — disse o mestre. — Dispare.",
    "Sem referência visual, todas as certezas de Kenji desmoronaram. Ele baixou o arco. — É impossível. Como acertar o que não vejo? — Você treinou anos para provar que é bom — respondeu o mestre. — Enquanto houver ego e medo de errar, haverá distância entre você e o alvo. Esqueça os sete anos. Volte a ser o garoto do primeiro dia e seja apenas a intenção.",
    "Kenji fechou os olhos e esvaziou a mente. Abandonou a vaidade, ergueu o arco e sentiu o alvo existir na escuridão. Puxou a corda sem cálculo e soltou a flecha. Mesmo depois que o som sumiu na noite, permaneceu imóvel, com o corpo e a mente totalmente presentes no disparo.",
    "O mestre acendeu uma lanterna e caminhou até o alvo: a flecha estava cravada no centro exato. — Agora, Kenji, você finalmente começou a aprender."
]

reflection_paragraphs = [
    "Este conto tem suas raízes na tradição do Kyudo (o caminho do arco) e do Zen-budismo japonês, cujos ensinamentos se consolidaram a partir do século XVI. A história ganhou fama mundial em 1948, quando o filósofo Eugen Herrigel publicou os relatos de seu treinamento com mestres arqueiros no Japão, transformando a cena do disparo no escuro em um clássico sobre a busca pela maestria.",
    "Por trás da jornada de Kenji, existe uma lição direta sobre obstinação e foco: a técnica sozinha tem um limite. Quando o esforço passa a ser alimentado pela vaidade ou pelo medo de errar, o ego cria ruído e nos afasta do nosso objetivo. Para quebrar essa barreira e alcançar a determinação pura, o conto aponta primeiro para um estado mental essencial conhecido como Shoshin.",
    "Shoshin: É a mente de principiante. Significa encarar qualquer objetivo com a mente aberta, limpa e livre do ego ou da hesitação de quem acha que já sabe tudo. No breu absoluto, Kenji só consegue acertar quando abandona o peso dos seus sete anos de treino e volta a ser o aprendiz do primeiro dia. Nos dias de hoje, vivemos cercados pela pressão de parecer especialistas o tempo todo. Seja nos estudos, no trabalho ou sob o olhar constante das redes sociais, o medo de errar em público e a ansiedade por aprovação funcionam exatamente como o orgulho de Kenji: geram ruído mental e nos paralisam antes mesmo de agirmos. Praticar o Shoshin atualmente é ter a coragem de silenciar a vaidade, deixar de lado a comparação e encarar suas metas com a humildade de quem está começando do zero — sem nada a provar, apenas focado em aprender, ajustar e evoluir.",
    "No entanto, esvaziar a mente para agir é apenas metade do caminho; a verdadeira maestria exige que essa presença não se perca no instante em que a flecha parte. É exatamente essa continuidade que nos leva ao Zanshin.",
    "Zanshin: É a mente que permanece — a manutenção da atenção, da postura e do controle mesmo após a ação ser executada. Kenji não baixa o arco nem se distrai assim que solta a corda; ele continua inteiro no disparo. Em um mundo moderno dominado por notificações, pressa e recompensas instantâneas, o Zanshin se tornou uma habilidade rara. Hoje, é comum nos dedicarmos com intensidade até entregar um projeto, concluir uma tarefa ou alcançar uma meta, mas desligarmos a atenção no segundo seguinte — relaxando demais diante de uma vitória ou desmoronando diante de um erro. Trazer o Zanshin para a rotina atual é entender que o foco não é um interruptor que se apaga no impacto. É sustentar a lucidez depois que o esforço termina: observar o resultado com calma, manter a disciplina mesmo quando ninguém está olhando e permanecer pronto para o próximo passo. Assim, ir atrás de um objetivo deixa de ser uma corrida exaustiva e passa a ser um estado constante de presença.",
    "Nesse capítulo, vimos por meio da jornada de Kenji que técnica e obstinação não bastam quando o orgulho e a ansiedade tomam conta da mente. No escuro absoluto, o arqueiro revelou o poder de dois conceitos trabalhando lado a lado: o Shoshin, a coragem de abandonar o ego para agir com a mente limpa de um principiante, e o Zanshin — que já vimos anteriormente, no Capítulo 1, mas que aqui aprofundamos ao vê-lo atuar em conjunto, sustentando a atenção e o controle mesmo após a flecha partir.",
    "A última lição que fica é direta: o maior obstáculo entre você e o seu objetivo raramente é a falta de capacidade, mas o excesso de ruído interno. Quando o Shoshin limpa a vaidade antes da ação e o Zanshin sustenta a presença depois dela, a determinação se torna pura — e até os alvos mais difíceis deixam de estar no escuro."
]

async def process_section(paragraphs, voice, out_path):
    segments = []
    temp_files = []
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    
    for i, p in enumerate(paragraphs):
        tmp = f"temp_ch4_{i}.mp3"
        comm = edge_tts.Communicate(p, voice)
        await comm.save(tmp)
        temp_files.append(tmp)
        
    curr = 0.0
    with open(out_path, "wb") as outfile:
        for tmp in temp_files:
            audio = MP3(tmp)
            dur = audio.info.length
            segments.append({
                "start": round(curr, 3),
                "end": round(curr + dur, 3)
            })
            curr += dur
            with open(tmp, "rb") as infile:
                outfile.write(infile.read())
                
    for tmp in temp_files:
        try:
            os.remove(tmp)
        except:
            pass
            
    return segments

async def main():
    voice_male = "pt-BR-AntonioNeural"
    voice_fem = "pt-BR-FranciscaNeural"
    
    print("Gerando áudio masculino do conto...")
    conto_male = await process_section(story_paragraphs, voice_male, "public/audio/capitulo-4.mp3")
    
    print("Gerando áudio masculino da reflexão...")
    refl_male = await process_section(reflection_paragraphs, voice_male, "public/audio/capitulo-4-reflexao.mp3")
    
    print("Gerando áudio feminino do conto...")
    conto_fem = await process_section(story_paragraphs, voice_fem, "public/audio/capitulo-4-fem.mp3")
    
    print("Gerando áudio feminino da reflexão...")
    refl_fem = await process_section(reflection_paragraphs, voice_fem, "public/audio/capitulo-4-reflexao-fem.mp3")
    
    # Atualiza timings json
    with open("src/data/audio-timings.json", "r", encoding="utf-8") as f:
        t_male = json.load(f)
    t_male["capitulo-4"] = {
        "conto": conto_male,
        "reflexao": refl_male
    }
    with open("src/data/audio-timings.json", "w", encoding="utf-8") as f:
        json.dump(t_male, f, indent=2, ensure_ascii=False)
        
    with open("src/data/audio-timings-fem.json", "r", encoding="utf-8") as f:
        t_fem = json.load(f)
    t_fem["capitulo-4"] = {
        "conto": conto_fem,
        "reflexao": refl_fem
    }
    with open("src/data/audio-timings-fem.json", "w", encoding="utf-8") as f:
        json.dump(t_fem, f, indent=2, ensure_ascii=False)
        
    print("Concluído com sucesso!")

asyncio.run(main())
