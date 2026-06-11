import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

type Evenement = {
  id: string;
  titre: string;
  categorie: string;
  date_evenement: string;
  heure_evenement: string | null;
  description_factuelle: string | null;
  child_id: string | null;
  statut: string;
};

type Enfant = { id: string; prenom_ou_alias: string };

function formaterDate(date: string): string {
  const [a, m, j] = date.split('-');
  return a && m && j ? `${j}/${m}/${a}` : date;
}

function dateHeure(ev: Evenement): string {
  const d = formaterDate(ev.date_evenement);
  return ev.heure_evenement ? `${d} à ${ev.heure_evenement.slice(0, 5)}` : d;
}

function infoStatut(s: string) {
  if (s === 'valide') return { texte: 'Validé', fond: '#e7f1ec', texteCouleur: '#2E6A4D' };
  if (s === 'exporte') return { texte: 'Exporté', fond: '#eceae4', texteCouleur: '#5a5a5a' };
  return { texte: 'Brouillon', fond: '#f5ecd9', texteCouleur: '#8A5A12' };
}

export default function Journal() {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [enfants, setEnfants] = useState<Enfant[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(false);
    const [resEvenements, resEnfants] = await Promise.all([
      supabase
        .from('events')
        .select('id, titre, categorie, date_evenement, heure_evenement, description_factuelle, child_id, statut')
        .order('date_evenement', { ascending: false }),
      supabase.from('children').select('id, prenom_ou_alias'),
    ]);
    if (resEvenements.error) {
      setErreur(true);
    } else {
      setEvenements(resEvenements.data ?? []);
      setEnfants(resEnfants.data ?? []);
    }
    setChargement(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger])
  );

  function nomEnfant(id: string | null): string | null {
    if (!id) return null;
    const e = enfants.find((x) => x.id === id);
    return e ? e.prenom_ou_alias : null;
  }

  return (
    <View style={styles.page}>
      <Text style={styles.titre}>Journal des événements</Text>

      <Pressable style={styles.boutonAjout} onPress={() => router.push('/nouvel-evenement')}>
        <Text style={styles.boutonAjoutTexte}>+ Nouvel événement</Text>
      </Pressable>

      {chargement ? (
        <View style={styles.centre}>
          <ActivityIndicator size="large" color="#15233F" />
        </View>
      ) : erreur ? (
        <View style={styles.centre}>
          <Text style={styles.messageErreur}>
            Le journal n'a pas pu être chargé. Vérifiez votre connexion, puis réessayez.
          </Text>
          <Pressable style={styles.bouton} onPress={charger}>
            <Text style={styles.boutonTexte}>Réessayer</Text>
          </Pressable>
        </View>
      ) : evenements.length === 0 ? (
        <View style={styles.centre}>
          <Text style={styles.messageVide}>Aucun événement enregistré pour le moment.</Text>
          <Text style={styles.messageVideSecondaire}>
            Appuyez sur « + Nouvel événement » pour en ajouter un.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.liste}>
          {evenements.map((ev) => {
            const statut = infoStatut(ev.statut);
            const enfant = nomEnfant(ev.child_id);
            return (
              <View key={ev.id} style={styles.carte}>
                <View style={styles.ligneHaut}>
                  <Text style={styles.titreEvenement}>{ev.titre}</Text>
                  <View style={[styles.badge, { backgroundColor: statut.fond }]}>
                    <Text style={[styles.badgeTexte, { color: statut.texteCouleur }]}>
                      {statut.texte}
                    </Text>
                  </View>
                </View>
                <Text style={styles.meta}>
                  {dateHeure(ev)} · {ev.categorie}
                  {enfant ? ` · ${enfant}` : ''}
                </Text>
                {ev.description_factuelle ? (
                  <Text style={styles.description}>{ev.description_factuelle}</Text>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F8F6F1', paddingTop: 60, paddingHorizontal: 20 },
  titre: { fontSize: 24, fontWeight: '700', color: '#15233F', marginBottom: 12 },
  boutonAjout: { backgroundColor: '#15233F', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 16 },
  boutonAjoutTexte: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  liste: { gap: 12, paddingBottom: 24 },
  carte: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#e2ddd0',
    shadowColor: '#15233F', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  ligneHaut: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  titreEvenement: { fontSize: 17, fontWeight: '600', color: '#15233F', flex: 1 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeTexte: { fontSize: 12, fontWeight: '600' },
  meta: { fontSize: 13, color: '#5a5a5a', marginTop: 6 },
  description: { fontSize: 14, color: '#3a3a3a', marginTop: 8, lineHeight: 20 },
  messageErreur: { fontSize: 15, color: '#9B2C2C', textAlign: 'center', lineHeight: 22 },
  messageVide: { fontSize: 16, color: '#15233F', textAlign: 'center', fontWeight: '600' },
  messageVideSecondaire: { fontSize: 14, color: '#5a5a5a', textAlign: 'center' },
  bouton: { backgroundColor: '#15233F', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  boutonTexte: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});