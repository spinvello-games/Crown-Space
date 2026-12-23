import {
  handleRedirectToExitPage,
  setGameResult,
  setInitialState,
} from '../../controllers';
import { stopConnection } from './index';
import { testData } from './../../../testData';

let testDataIndex = 0;

export default [
  {
    target: 'InitialStateResult',
    callback: data => {
      if (!data?.matrix?.length) {
        console.log('Initial state is null');
        stopConnection();
        handleRedirectToExitPage();
        return;
      }

      setInitialState(data);
    },
  },
  {
    target: 'GameActionResult',
    callback: data => {
      if (data?.result === null) {
        handleRedirectToExitPage();
        return;
      }

      // --------- open comment for use test data
      // setGameResult(testData[testDataIndex]);
      // testDataIndex++;
      // if (testDataIndex === testData.length) {
      //   testDataIndex = 0;
      // }
      // ------------ open comment for use test data
      setGameResult(data);
    },
  },
];
