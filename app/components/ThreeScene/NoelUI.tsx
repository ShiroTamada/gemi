import { Html } from "@react-three/drei";
import styles from "@/app/styles/NoelScene.module.css";

export default function NoelUI() {
    return (
      <Html fullscreen className={styles.container}>
        <h1 className={styles.title}>
           merry christmas 
        </h1>
      </Html>
    );
}
