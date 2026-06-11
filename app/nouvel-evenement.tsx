import { supabase } from '@/lib/supabase';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Stack, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView, StyleSheet,
    Text, TextInput,
    View,
} from 'react-native';

const CATEGORIES = ["Remise d'enfant", 'Santé', 'École', 'Communication', 'Frais', 'Autre'];

// Mots à tonalité émotionnelle ou accusatoire — sert à SUGGÉRER, jamais à bloquer.
const MOTS_SENSIBLES = [
  'toujours', 'jamais', 'menteur', 'menteuse', 'irresponsable',
  'égoïste', 'nul', 'incapable', 'honteux', 'honte', 'évidemment',
];

type Enfant = { id: string; prenom_ou_alias: string };

function versDateISO(d: Date): string {
  const a = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${a}-${m}-${j}`;
}

export default function NouvelEvenement() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Autre');
  const [date, setDate] = useState(new Date());
  const [afficherPicker, setAfficherPicker] = useState(false);
  const [childId, setChildId] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [enfants, setEnfants] = useState<Enfant[]>([]);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('children').select('id, prenom_ou_alias').then(({ data }) => {
      setEnfants(data ?? []);
    });
  }, []);

  const texteBas = description.toLowerCase();
  const motsDetectes = MOTS_SENSIBLES.filter((mot) => texteBas.includes(mot));

  async function enregistrer() {
    setErreur(null);
    if (!titre.trim()) {
      setErreur('Le titre est obligatoire.');
      return;
    }
    setEnCours(true);
    const { error } = await supabase.from('events').insert({
      titre: titre.trim(),
      categorie,
      date_evenement: versDateISO(date),
      description_factuelle: description.trim() || null,
      child_id: childId || null,
    });
    setEnCours(false);
    if (error) {
      setErreur("L'enregistrement n'a pas pu être effectué. Vérifiez votre connexion, puis réessayez.");
    } else {
      router.back();
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Nouvel événement' }} />
      <ScrollView style={styles.page} contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">

        <Text style={styles.label}>Titre *</Text>
        <TextInput
          style={styles.champ}
          placeholder="Ex. : Remise d'enfant à 18h"
          placeholderTextColor="#9aa0a6"
          value={titre}
          onChangeText={setTitre}
        />

        <Text style={styles.label}>Catégorie</Text>
        <View style={styles.puces}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              style={[styles.puce, categorie === c && styles.puceActive]}
              onPress={() => setCategorie(c)}
            >
              <Text style={[styles.puceTexte, categorie === c && styles.puceTexteActif]}>{c}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Date</Text>
        <Pressable style={styles.champ} onPress={() => setAfficherPicker(true)}>
          <Text style={styles.champTexte}>{date.toLocaleDateString('fr-FR')}</Text>
        </Pressable>
        {afficherPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            onChange={(_e, selectionnee) => {
              setAfficherPicker(false);
              if (selectionnee) setDate(selectionnee);
            }}
          />
        )}

        {enfants.length > 0 && (
          <>
            <Text style={styles.label}>Enfant concerné (facultatif)</Text>
            <View style={styles.puces}>
              <Pressable
                style={[styles.puce, childId === null && styles.puceActive]}
                onPress={() => setChildId(null)}
              >
                <Text style={[styles.puceTexte, childId === null && styles.puceTexteActif]}>Aucun</Text>
              </Pressable>
              {enfants.map((e) => (
                <Pressable
                  key={e.id}
                  style={[styles.puce, childId === e.id && styles.puceActive]}
                  onPress={() => setChildId(e.id)}
                >
                  <Text style={[styles.puceTexte, childId === e.id && styles.puceTexteActif]}>
                    {e.prenom_ou_alias}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>Description factuelle</Text>
        <TextInput
          style={[styles.champ, styles.champMulti]}
          placeholder="Décrivez ce qui est observable : horaires, paroles exactes, faits."
          placeholderTextColor="#9aa0a6"
          multiline
          value={description}
          onChangeText={setDescription}
        />

        {motsDetectes.length > 0 && (
          <View style={styles.astuce}>
            <Text style={styles.astuceTexte}>
              Astuce neutralité : votre texte contient des termes peu factuels ({motsDetectes.join(', ')}).
              Préférez décrire ce qui est observable (horaires, paroles exactes, faits) plutôt qu'une interprétation.
            </Text>
          </View>
        )}

        {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

        <Pressable
          style={[styles.bouton, enCours && styles.boutonInactif]}
          onPress={enregistrer}
          disabled={enCours}
        >
          {enCours ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.boutonTexte}>Enregistrer (brouillon)</Text>
          )}
        </Pressable>

        <Text style={styles.note}>
          L'événement est enregistré en brouillon. Vous pourrez le valider plus tard depuis l'application web.
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F8F6F1' },
  contenu: { padding: 20, gap: 8, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: '#15233F', marginTop: 12 },
  champ: { backgroundColor: '#ffffff', borderRadius: 10, padding: 14, fontSize: 16, color: '#15233F', borderWidth: 1, borderColor: '#e2ddd0' },
  champTexte: { fontSize: 16, color: '#15233F' },
  champMulti: { minHeight: 110, textAlignVertical: 'top' },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  puce: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2ddd0' },
  puceActive: { backgroundColor: '#15233F', borderColor: '#15233F' },
  puceTexte: { fontSize: 14, color: '#15233F' },
  puceTexteActif: { color: '#ffffff' },
  astuce: { backgroundColor: '#f5ecd9', borderRadius: 10, padding: 12, marginTop: 8 },
  astuceTexte: { fontSize: 13, color: '#8A5A12', lineHeight: 19 },
  erreur: { color: '#9B2C2C', fontSize: 14, marginTop: 8 },
  bouton: { backgroundColor: '#15233F', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 16 },
  boutonInactif: { opacity: 0.6 },
  boutonTexte: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  note: { fontSize: 12, color: '#5a5a5a', textAlign: 'center', marginTop: 12, lineHeight: 18 },
});