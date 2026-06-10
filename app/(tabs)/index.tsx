import { supabase } from '@/lib/supabase';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView, StyleSheet,
  Text,
  View,
} from 'react-native';

type Enfant = {
  id: string;
  prenom_ou_alias: string;
  date_naissance: string | null;
};

function formaterDate(valeur: string | null): string {
  if (!valeur) return 'Date de naissance non renseignée';
  const d = new Date(valeur);
  if (isNaN(d.getTime())) return 'Date de naissance non renseignée';
  return `Né(e) le ${d.toLocaleDateString('fr-FR')}`;
}

export default function Accueil() {
  const [enfants, setEnfants] = useState<Enfant[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(false);
    const { data, error } = await supabase
      .from('children')
      .select('id, prenom_ou_alias, date_naissance')
      .order('created_at', { ascending: true });
    if (error) {
      setErreur(true);
    } else {
      setEnfants(data ?? []);
    }
    setChargement(false);
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  return (
    <View style={styles.page}>
      <View style={styles.entete}>
        <Text style={styles.titre}>Vos enfants</Text>
        <Pressable onPress={() => supabase.auth.signOut()}>
          <Text style={styles.lienDeco}>Se déconnecter</Text>
        </Pressable>
      </View>

      {chargement ? (
        <View style={styles.centre}>
          <ActivityIndicator size="large" color="#15233F" />
        </View>
      ) : erreur ? (
        <View style={styles.centre}>
          <Text style={styles.messageErreur}>
            La liste n'a pas pu être chargée. Vérifiez votre connexion, puis réessayez.
          </Text>
          <Pressable style={styles.bouton} onPress={charger}>
            <Text style={styles.boutonTexte}>Réessayer</Text>
          </Pressable>
        </View>
      ) : enfants.length === 0 ? (
        <View style={styles.centre}>
          <Text style={styles.messageVide}>
            Aucun enfant enregistré pour le moment.
          </Text>
          <Text style={styles.messageVideSecondaire}>
            Vous pourrez en ajouter depuis l'application web.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.liste}>
          {enfants.map((enfant) => (
            <View key={enfant.id} style={styles.carte}>
              <Text style={styles.nom}>{enfant.prenom_ou_alias}</Text>
              <Text style={styles.detail}>{formaterDate(enfant.date_naissance)}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F8F6F1', paddingTop: 60, paddingHorizontal: 20 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  titre: { fontSize: 26, fontWeight: '700', color: '#15233F' },
  lienDeco: { fontSize: 14, color: '#8A5A12' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  liste: { gap: 12, paddingBottom: 24 },
  carte: {
    backgroundColor: '#ffffff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#e2ddd0',
    shadowColor: '#15233F', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  nom: { fontSize: 18, fontWeight: '600', color: '#15233F' },
  detail: { fontSize: 14, color: '#5a5a5a', marginTop: 4 },
  messageErreur: { fontSize: 15, color: '#9B2C2C', textAlign: 'center', lineHeight: 22 },
  messageVide: { fontSize: 16, color: '#15233F', textAlign: 'center', fontWeight: '600' },
  messageVideSecondaire: { fontSize: 14, color: '#5a5a5a', textAlign: 'center' },
  bouton: { backgroundColor: '#15233F', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 24 },
  boutonTexte: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});