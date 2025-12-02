import { useState, useCallback } from 'react';

type HistoryState<T> = {
  past: T[];
  present: T;
  future: T[];
};

export function useHistory<T>(initialPresent: T) {
  const [state, setState] = useState<HistoryState<T>>({
    past: [],
    present: initialPresent,
    future: [],
  });

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;

    const { past, present, future } = state;
    const newPast = past.slice(0, past.length - 1);
    const newPresent = past[past.length - 1];
    const newFuture = [present, ...future];

    setState({
      past: newPast,
      present: newPresent,
      future: newFuture,
    });
  }, [canUndo, state]);

  const redo = useCallback(() => {
    if (!canRedo) return;

    const { past, present, future } = state;
    const newPast = [...past, present];
    const newPresent = future[0];
    const newFuture = future.slice(1);

    setState({
      past: newPast,
      present: newPresent,
      future: newFuture,
    });
  }, [canRedo, state]);

  const set = useCallback((newPresent: T | ((currentState: T) => T)) => {
    setState(currentState => {
      const newPresentValue = typeof newPresent === 'function' 
        ? (newPresent as (currentState: T) => T)(currentState.present)
        : newPresent;

      if (newPresentValue === currentState.present) {
        return currentState;
      }
      
      return {
        past: [...currentState.past, currentState.present],
        present: newPresentValue,
        future: [],
      };
    });
  }, []);
  
  const reset = useCallback((newPresent: T) => {
    setState({
      past: [],
      present: newPresent,
      future: [],
    });
  }, [])

  return {
    state: state.present,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
  };
}
