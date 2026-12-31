
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'nisje-quiz-data-v3';

const QUESTIONS = [
  { question: 'Nemn eit gutenamn i Noreg', answers: [['Ola',50],['Lars',50],['Per',50],['Jakob',150],['Erlend',150],['Sondre',150],['Birk',300],['Viljar',300],['Håkon',425],['Torbjørn',500]] },
  { question: 'Nemn ein norsk by', answers: [['Oslo',50],['Bergen',50],['Trondheim',50],['Stavanger',150],['Molde',150],['Arendal',150],['Førde',300],['Røros',300],['Vardø',425],['Honningsvåg',500]] },
  { question: 'Nemn eit dyr som lever i Noreg', answers: [['Elg',50],['Rev',50],['Bjørn',50],['Grevling',150],['Mår',150],['Røyskatt',300],['Jerv',300],['Fjellrev',425],['Lemen',425],['Fjellvåk',500]] },
  { question: 'Nemn ein norsk artist', answers: [['Kygo',50],['Aurora',50],['Sigrid',50],['Astrid S',150],['Dagny',150],['Bertine Zetlitz',300],['Moddi',300],['Bendik',425],['Frida Ånnevik',425],['Odd Nordstoga',500]] },
  { question: 'Nemn ein norsk øy', answers: [['Svalbard',50],['Senja',50],['Hitra',150],['Karmøy',150],['Røst',300],['Utsira',300],['Værøy',425],['Lovund',425],['Træna',500]] },
  { question: 'Nemn ein norsk fjord', answers: [['Geirangerfjorden',50],['Sognefjorden',50],['Hardangerfjorden',150],['Oslofjorden',150],['Nærøyfjorden',300],['Lysefjorden',300],['Aurlandsfjorden',425],['Hjørundfjorden',500]] },
  { question: 'Nemn ein norsk fotballklubb', answers: [['Rosenborg',50],['Brann',50],['Vålerenga',50],['Molde',150],['Tromsø',150],['Odd',300],['Bryne',300],['Sogndal',425],['Mjøndalen',425],['Åsane',500]] },
  { question: 'Nemn ein norsk innsjø', answers: [['Mjøsa',50],['Femunden',50],['Randsfjorden',150],['Tyrifjorden',150],['Vansjø',300],['Sperillen',300],['Bygdin',425],['Hornindalsvatnet',500]] },
  { question: 'Nemn ein norsk fjelltopp', answers: [['Galdhøpiggen',50],['Glittertind',50],['Snøhetta',150],['Gaustatoppen',150],['Store Skagastølstind',300],['Rondslottet',300],['Surtningssue',425],['Store Austanbotntind',500]] },
  { question: 'Nemn ein norsk kommune', answers: [['Oslo',50],['Bergen',50],['Stavanger',50],['Voss',150],['Alta',150],['Sogndal',300],['Aurland',300],['Lærdal',425],['Fedje',500]] },
  { question: 'Nemn ein norsk fugl', answers: [['Måse',50],['Ørn',50],['Kråke',50],['Hegre',150],['Lom',150],['Lundefugl',300],['Storlom',300],['Havørn',425],['Hubro',500]] },
  { question: 'Nemn ein norsk øykommune', answers: [['Austevoll',50],['Karmøy',150],['Utsira',300],['Fedje',425],['Røst',500]] },
  { question: 'Nemn eit norsk etternamn', answers: [['Hansen',50],['Johansen',50],['Olsen',50],['Haugen',150],['Bakken',150],['Lunde',300],['Hovland',300],['Sæther',425],['Tveit',500]] },
  { question: 'Nemn ein norsk nasjonalpark', answers: [['Jotunheimen',50],['Hardangervidda',50],['Rondane',150],['Dovrefjell',150],['Femundsmarka',300],['Folgefonna',300],['Gutulia',425],['Lomsdal-Visten',500]] },
  { question: 'Nemn ein norsk foss', answers: [['Vøringsfossen',50],['Låtefossen',150],['Kjosfossen',150],['Langfoss',300],['Månafossen',300],['Feigefossen',425],['Vettisfossen',500]] },
  { question: 'Nemn ein norsk dialekt', answers: [['Bergensdialekt',50],['Trøndersk',50],['Stavangersk',150],['Nordnorsk',150],['Sunnmørsk',300],['Sogning',300],['Setesdalsdialekt',425],['Vossamål',500]] },
  { question: 'Nemn ein norsk kystby', answers: [['Bergen',50],['Stavanger',50],['Kristiansand',150],['Ålesund',150],['Florø',300],['Måløy',300],['Risør',425],['Farsund',500]] },
  { question: 'Nemn ein norsk forfattar', answers: [['Jo Nesbø',50],['Jostein Gaarder',50],['Knut Hamsun',150],['Tarjei Vesaas',150],['Herbjørg Wassmo',300],['Lars Saabye Christensen',300],['Olaug Nilssen',425],['Bergsveinn Birgisson',500]] },
  { question: 'Nemn ein norsk fugleart', answers: [['Kjøttmeis',50],['Gråspurv',50],['Rødstrupe',150],['Gjerdesmett',150],['Vipe',300],['Stær',300],['Vandrefalk',425],['Dvergspett',500]] },
  { question: 'Nemn ein norsk dal', answers: [['Gudbrandsdalen',50],['Hallingdal',50],['Setesdal',150],['Østerdalen',150],['Numedal',300],['Valdres',300],['Jostedalen',425],['Innerdalen',500]] },
];

function getToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function getDailyQuestions(date) {
  const hash = (str) => {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return h;
  };
  return [...QUESTIONS]
    .sort((a,b) => hash(date + a.question) - hash(date + b.question))
    .slice(0,10);
}

function normalize(value) {
  return value.trim().toLocaleLowerCase('nb-NO').replace(/\s+/g,' ');
}

function getAnswerScore(question, answer) {
  const found = question.answers.find(
    item => normalize(item[0]) === normalize(answer)
  );
  return found ? found[1] : 0;
}

function getTier(points) {
  if (points === 500) return 'GULLSVAR';
  if (points >= 425) return 'SUPERNISJE';
  if (points >= 300) return 'SJELDEN';
  if (points >= 150) return 'NORMALT';
  if (points >= 50) return 'OPPLAGT';
  return 'INGEN POENG';
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(20);
  const submittingRef = useRef(false);

  useEffect(() => {
    async function loadGame() {
      try {
        const today = getToday();
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          const data = JSON.parse(saved);
          if (data.date === today) {
            setSession(data);
            return;
          }
        }

        const newSession = {
          date: today,
          index: 0,
          answers: [],
          completed: false,
          started: false,
        };

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSession));
        setSession(newSession);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
    loadGame();
  }, []);

  async function startQuiz() {
    if (!session || session.completed) return;
    const updated = { ...session, started: true };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSession(updated);
    setSecondsLeft(20);
  }

  async function submitAnswer(timedOut = false) {
    if (
      submittingRef.current ||
      (!answer.trim() && !timedOut) ||
      !session ||
      session.completed ||
      !session.started
    ) return;

    submittingRef.current = true;

    const questions = getDailyQuestions(session.date);
    const question = questions[session.index];
    const finalAnswer = answer.trim();
    const points = finalAnswer ? getAnswerScore(question, finalAnswer) : 0;

    const newAnswers = [
      ...session.answers,
      {
        question: question.question,
        answer: finalAnswer || 'Ingen svar',
        points,
        tier: getTier(points),
      },
    ];

    const lastQuestion = session.index === 9;
    const nextSession = {
      ...session,
      index: lastQuestion ? 9 : session.index + 1,
      answers: newAnswers,
      completed: lastQuestion,
    };

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
      setAnswer('');
      setSecondsLeft(20);
    } catch (error) {
      console.log(error);
    } finally {
      submittingRef.current = false;
    }
  }

  useEffect(() => {
    if (
      loading ||
      !session ||
      !session.started ||
      session.completed
    ) return;

    if (secondsLeft <= 0) {
      submitAnswer(true);
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft(value => value - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft, loading, session]);

  const totalScore = session
    ? session.answers.reduce((sum,item) => sum + item.points,0)
    : 0;

  if (loading || !session) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.logo}>NISJE</Text>
        <Text style={styles.loading}>Lastar...</Text>
      </SafeAreaView>
    );
  }

  const questions = getDailyQuestions(session.date);
  const currentQuestion = questions[session.index];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>NISJE</Text>
        <Text style={styles.subtitle}>DEN DAGLEGE QUIZEN</Text>

        {session.completed ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>DAGENS RESULTAT</Text>
            <Text style={styles.score}>{totalScore}</Text>
            <Text style={styles.pointsLabel}>POENG</Text>
            <Text style={styles.message}>
              Du har fullført dagens 10 spørsmål!
            </Text>

            {session.answers.map((item,index) => (
              <View style={styles.resultRow} key={index}>
                <View style={styles.resultDetails}>
                  <Text style={styles.resultQuestion}>
                    {index+1}. {item.question}
                  </Text>
                  <Text style={styles.resultAnswer}>{item.answer}</Text>
                  <Text style={styles.tier}>{item.tier}</Text>
                </View>
                <Text style={styles.resultPoints}>{item.points}</Text>
              </View>
            ))}

            <Text style={styles.waitMessage}>
              Nye spørsmål kjem i morgon.
            </Text>
          </View>
        ) : !session.started ? (
          <View style={styles.card}>
            <Text style={styles.welcomeTitle}>ER DU KLAR?</Text>
            <Text style={styles.welcomeText}>
              10 spørsmål. 20 sekund per spørsmål.
              Finn dei mest nisjete svara du kan!
            </Text>
            <Text style={styles.welcomeText}>
              Du får berre eitt forsøk på kvart spørsmål.
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={startQuiz}
            >
              <Text style={styles.buttonText}>START QUIZEN</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.timerCard}>
              <Text style={styles.timerLabel}>TID IGJEN</Text>
              <Text style={[
                styles.timerNumber,
                secondsLeft <= 5 && styles.timerUrgent
              ]}>
                {secondsLeft}
              </Text>
              <Text style={styles.timerLabel}>SEKUND</Text>
            </View>

            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                SPØRSMÅL {session.index+1} AV 10
              </Text>
              <Text style={styles.progressText}>
                {session.answers.length}/10
              </Text>
            </View>

            <View style={styles.progressBar}>
              <View style={[
                styles.progressFill,
                { width: `${session.index*10}%` }
              ]}/>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>DAGENS UTFORDRING</Text>
              <Text style={styles.question}>
                {currentQuestion.question}
              </Text>

              <TextInput
                style={styles.input}
                value={answer}
                onChangeText={setAnswer}
                placeholder="Skriv svaret ditt..."
                placeholderTextColor="#777"
                editable={secondsLeft > 0}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={() => submitAnswer(false)}
              />

              <TouchableOpacity
                style={[
                  styles.button,
                  !answer.trim() && styles.buttonDisabled
                ]}
                onPress={() => submitAnswer(false)}
                disabled={!answer.trim()}
              >
                <Text style={styles.buttonText}>LÅS SVARET</Text>
              </TouchableOpacity>

              <Text style={styles.smallText}>
                Du får berre eitt forsøk per spørsmål.
              </Text>
            </View>
          </>
        )}

        <View style={styles.pointsCard}>
          <Text style={styles.sectionTitle}>POENGSYSTEM</Text>
          <Text style={styles.pointsLine}>OPPLAGT — 50 poeng</Text>
          <Text style={styles.pointsLine}>NORMALT — 150 poeng</Text>
          <Text style={styles.pointsLine}>SJELDEN — 300 poeng</Text>
          <Text style={styles.pointsLine}>SUPERNISJE — 425 poeng</Text>
          <Text style={styles.pointsLine}>GULLSVAR — 500 poeng</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#101512' },
  content: { padding: 22, paddingTop: 35, paddingBottom: 50 },
  logo: {
    color: '#D6F36A', fontSize: 48, fontWeight: '900',
    letterSpacing: 8, textAlign: 'center',
  },
  subtitle: {
    color: '#FFFFFF', textAlign: 'center', letterSpacing: 3,
    fontSize: 12, marginTop: 5, marginBottom: 30,
  },
  loading: { color: '#FFFFFF', textAlign: 'center', marginTop: 40 },
  card: {
    backgroundColor: '#202A22', borderRadius: 20,
    padding: 22, marginBottom: 20,
  },
  welcomeTitle: {
    color: '#D6F36A', fontSize: 28, fontWeight: '900',
    textAlign: 'center', marginBottom: 20,
  },
  welcomeText: {
    color: '#FFFFFF', fontSize: 16, textAlign: 'center',
    lineHeight: 25, marginBottom: 18,
  },
  timerCard: {
    backgroundColor: '#202A22', borderRadius: 18,
    padding: 15, alignItems: 'center', marginBottom: 22,
  },
  timerLabel: {
    color: '#AEBBAE', fontSize: 11, letterSpacing: 3,
    fontWeight: 'bold',
  },
  timerNumber: { color: '#D6F36A', fontSize: 58, fontWeight: '900' },
  timerUrgent: { color: '#FF625D' },
  progressRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 9,
  },
  progressText: { color: '#D6F36A', fontSize: 12, fontWeight: 'bold' },
  progressBar: {
    height: 6, backgroundColor: '#303B32',
    borderRadius: 10, marginBottom: 20, overflow: 'hidden',
  },
  progressFill: { height: 6, backgroundColor: '#D6F36A' },
  sectionTitle: {
    color: '#D6F36A', fontSize: 12, letterSpacing: 2,
    fontWeight: 'bold', marginBottom: 16,
  },
  question: {
    color: '#FFFFFF', fontSize: 27, fontWeight: 'bold',
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 16, fontSize: 17, color: '#111111', marginBottom: 15,
  },
  button: {
    backgroundColor: '#D6F36A', padding: 17,
    borderRadius: 12, alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: {
    color: '#101512', fontWeight: '900',
    letterSpacing: 2, fontSize: 15,
  },
  smallText: {
    color: '#AEBBAE', textAlign: 'center',
    marginTop: 15, fontSize: 12,
  },
  pointsCard: {
    backgroundColor: '#202A22', borderRadius: 16, padding: 20,
  },
  pointsLine: { color: '#FFFFFF', fontSize: 14, marginVertical: 4 },
  score: {
    color: '#FFFFFF', fontSize: 65,
    fontWeight: '900', textAlign: 'center',
  },
  pointsLabel: {
    color: '#D6F36A', textAlign: 'center', letterSpacing: 4,
  },
  message: {
    color: '#FFFFFF', textAlign: 'center',
    marginTop: 20, marginBottom: 25,
  },
  resultRow: {
    flexDirection: 'row', borderTopWidth: 1,
    borderTopColor: '#3B493D', paddingVertical: 13,
    alignItems: 'center',
  },
  resultDetails: { flex: 1 },
  resultQuestion: { color: '#FFFFFF', fontWeight: 'bold' },
  resultAnswer: { color: '#C0CBBF', marginTop: 3 },
  tier: { color: '#D6F36A', fontSize: 10, marginTop: 4 },
  resultPoints: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },
  waitMessage: {
    color: '#D6F36A', textAlign: 'center',
    marginTop: 25, fontWeight: 'bold',
  },
});
