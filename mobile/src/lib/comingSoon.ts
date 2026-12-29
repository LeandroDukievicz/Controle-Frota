import { Alert } from 'react-native';

/** Ações do wireframe que dependem de backend e ainda não existem. */
export function comingSoon(feature: string) {
  Alert.alert(feature, 'Este recurso ainda não está disponível nesta versão.');
}
