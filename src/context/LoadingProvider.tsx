import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import Loading from "../components/Loading";
import { forceReveal } from "../components/utils/reveal";

interface LoadingType {
  isLoading: boolean;
  setIsLoading: (state: boolean) => void;
  setLoading: (percent: number) => void;
}

export const LoadingContext = createContext<LoadingType | null>(null);

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(0);

  const value = {
    isLoading,
    setIsLoading,
    setLoading,
  };
  // Filet de sécurité : si le chargement 3D n'aboutit pas (WebGL bloqué, réseau lent,
  // extension qui bloque un fichier…), le site s'affiche quand même.
  useEffect(() => {
    const finish = window.setTimeout(() => setLoading(100), 15000);
    const force = window.setTimeout(() => {
      forceReveal();
      setIsLoading(false);
    }, 19000);
    return () => {
      window.clearTimeout(finish);
      window.clearTimeout(force);
    };
  }, []);

  return (
    <LoadingContext.Provider value={value as LoadingType}>
      {isLoading && <Loading percent={loading} />}
      <main className="main-body">{children}</main>
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};
