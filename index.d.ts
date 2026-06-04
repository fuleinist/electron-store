import {type Except} from 'type-fest';
import Conf, {type Options as ConfigOptions} from 'conf';

export {Schema} from 'conf';

// Override Deserialize to allow undefined return (e.g. for yaml.safeLoad which can return undefined)
export type Deserialize<T> = (text: string) => T | undefined;

export type Options<T extends Record<string, any>> = Except<ConfigOptions<T>, 'configName' | 'projectName' | 'projectVersion' | 'projectSuffix' | 'deserialize'> & {
	/**
	Name of the storage file (without extension).

	This is useful if you want multiple storage files for your app. Or if you're making a reusable Electron module that persists some data, in which case you should **not** use the name `config`.

	@default 'config'
	*/
	readonly name?: string;

	/**
	Function to deserialize the config object from a UTF-8 string when reading the config file.

	You would usually not need this, but it could be useful if you want to use a format other than JSON.

	@default JSON.parse
	*/
	readonly deserialize?: Deserialize<T>;
};

/**
Simple data persistence for your [Electron](https://electronjs.org) app or module - Save and load user settings, app state, cache, etc.
*/
export default class ElectronStore<T extends Record<string, any> = Record<string, unknown>> extends Conf<T> {
	/**
	Initializer to set up the required `ipc` communication channels for the module when a `Store` instance is not created in the main process and you are creating a `Store` instance in the Electron renderer process only.
	*/
	static initRenderer(): void;

	/**
	Changes are written to disk atomically, so if the process crashes during a write, it will not corrupt the existing store.

	@example
	```
	import Store from 'electron-store';

	type StoreType = {
		isRainbow: boolean,
		unicorn?: string
	}

	const store = new Store<StoreType>({
		defaults: {
			isRainbow: true
		}
	});

	store.get('isRainbow');
	//=> true

	store.set('unicorn', '🦄');
	console.log(store.get('unicorn'));
	//=> '🦄'

	store.delete('unicorn');
	console.log(store.get('unicorn'));
	//=> undefined
	```
	*/
	constructor(options?: Options<T>);

	/**
	Open the storage file in the user's editor.

 	Returns a promise that resolves when the editor has been opened, or rejects if it failed to open.
	*/
	openInEditor(): Promise<void>;

	/**
	Get an item.

	Throws a `TypeError` if `key` is `undefined`, as `undefined` is not a valid store key. Use the `store` property to access the entire store contents.
	*/
	get<Key extends keyof T>(key: Key): T[Key];
	get<Key extends keyof T>(key: Key, defaultValue: T[Key]): T[Key];
	get<Key extends string>(key: Exclude<Key, keyof T>, defaultValue?: unknown): unknown;
	get<Key extends string>(key: Exclude<Key, keyof T>): unknown;
}
