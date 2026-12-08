import {useEffect, useReducer, useState} from "react";
import {firestore,collection,addDoc,serverTimestamp,onSnapshot,query,orderBy,doc,updateDoc,deleteDoc,TODOS} from "../firebase/Config";

interface Task {
    id: string;
    name: string;
    done: boolean;
}


export default function useTodos() {
    const [tasks, setTasks] = useState<Task[]>([]);


    useEffect(() => {
        const colRef = collection(firestore, TODOS);
        const q = query(colRef, orderBy("createdAt", "desc"));

        const unsubscribe = onSnapshot(q, (snap) => {
            const rows: Task[] = snap.docs.map(d => {
                const data = d.data();
                //console.log("DOC ID:", d.id);
                //console.log("Task name:", data.name);
                //console.log("Task status:", data.done);

                return {
                    id: d.id,
                    name: data.name,
                    done: data.done ?? false,
                };
            });

            setTasks(rows);
        }, (err) => {
            console.error("Failed to retrieve tasks", err);
        });

        return () => unsubscribe();
    }, []);

    
    const addTask = async (name: string) => {
        try {
            await addDoc(collection(firestore, TODOS), {
                name: name,
                done: false,
                createdAt: serverTimestamp(),
            });
        } catch (err) {
            console.error("Failed to add task", err);
        }
    };

    
    const toggleTask = async (id: string) => {
        try {
            const task = tasks.find(t => t.id === id);

            if (!task) return;

            await updateDoc(doc(firestore, TODOS, id), {
                done: !task.done,
            });
        } catch (err) {
            console.error("Failed to update task", err);
        }
    };

    
    const deleteTask = async (id: string) => {
        try {
            await deleteDoc(doc(firestore, TODOS, id));
        } catch (err) {
            console.error("Failed to delete task", err);
        }
    };

    return {
        tasks,
        addTask,
        toggleTask,
        deleteTask,
    };
}